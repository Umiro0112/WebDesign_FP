const MOVE_SPEED = 235;
const MOVE_KEYS = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
const VECTORS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const destinations = {
  shinjuku: { ja: "新宿", en: "Shinjuku", fare: 210, platform: 2, lineJa: "山手線", lineEn: "Yamanote Line", direction: "内回り · Inner loop", minutes: 8 },
  ueno: { ja: "上野", en: "Ueno", fare: 180, platform: 1, lineJa: "山手線", lineEn: "Yamanote Line", direction: "外回り · Outer loop", minutes: 6 },
  asakusa: { ja: "浅草", en: "Asakusa", fare: 220, platform: 3, lineJa: "銀座線", lineEn: "Ginza Line", direction: "浅草方面 · For Asakusa", minutes: 10 },
};
const payments = [{ id: "cash", icon: "¥", ja: "現金", en: "Cash" }, { id: "card", icon: "▰", ja: "カード", en: "Card" }, { id: "mobile", icon: "▣", ja: "スマホ決済", en: "Mobile Payment" }];

export function initializeStation(app, { inventory, onExit }) {
  const scene = app.querySelector('[data-scene="station"]'), room = app.querySelector("[data-station-room]"), concourse = app.querySelector("[data-station-concourse]"), platform = app.querySelector("[data-station-platform]"), player = app.querySelector("[data-station-player]");
  const map = app.querySelector("[data-station-map]"), mapAction = app.querySelector("[data-station-map-action]"), machine = app.querySelector("[data-station-machine]"), machineAction = app.querySelector("[data-station-machine-action]"), gates = app.querySelector("[data-station-gates]"), gateAction = app.querySelector("[data-station-gate-action]");
  const route = app.querySelector("[data-station-route]"), routeLabel = app.querySelector("[data-station-route-label]"), gateLabel = app.querySelector("[data-station-gate-label]");
  const train = app.querySelector("[data-station-train]"), trainLabel = app.querySelector("[data-station-train-label]"), board = app.querySelector("[data-platform-board]"), boardAction = app.querySelector("[data-station-board-action]"), trainAction = app.querySelector("[data-station-board-train]"), waitLabel = app.querySelector("[data-platform-wait]");
  const overlay = app.querySelector("[data-station-overlay]"), modalContent = app.querySelector("[data-station-modal-content]"), toast = app.querySelector("[data-station-toast]");
  const pressed = new Set();
  let mode = "concourse", position = { x: 0, y: 0 }, roomSize = { width: 0, height: 0 }, nearMap = false, nearMachine = false, nearGate = false, nearBoard = false, nearTrain = false;
  let destinationId = null, ticketType = "one-way", passengers = 1, hasTicket = false, tripComplete = false, stage = "type", paying = false, trainArrived = false, arrivalTimer = null, countdownTimer = null, seconds = 8, lastTime = performance.now(), toastTimer;
  if (!scene) return { start() {}, closeOverlay() { return false; } };

  function line(ja, en) { return `<div class="conversation-line"><h2 class="dialogue-primary" lang="ja">${ja}</h2><p class="dialogue-translation" lang="en">${en}</p></div>`; }
  function isActive() { return !scene.hidden; }
  function canMove() { return isActive() && overlay.hidden && !inventory.isOpen(); }
  function renderPlayer() { player.style.setProperty("--station-player-x", `${position.x}px`); player.style.setProperty("--station-player-y", `${position.y}px`); }
  function distanceTo(element) { const x = Math.max(element.offsetLeft, Math.min(position.x, element.offsetLeft + element.offsetWidth)); const y = Math.max(element.offsetTop, Math.min(position.y, element.offsetTop + element.offsetHeight)); return Math.hypot(position.x - x, position.y - y); }
  function showToast(message) { clearTimeout(toastTimer); toast.textContent = message; toast.hidden = false; toastTimer = setTimeout(() => { toast.hidden = true; }, 1800); }
  function placeAtEntrance() { roomSize = { width: room.clientWidth, height: room.clientHeight }; position = { x: room.clientWidth / 2, y: room.clientHeight - 62 }; renderPlayer(); updateNearby(); }
  function isBlocked(next) {
    const halfX = 18, halfY = 25;
    if (next.x - halfX < 8 || next.x + halfX > room.clientWidth - 8 || next.y - halfY < 8 || next.y + halfY > room.clientHeight - 8) return true;
    const obstacles = mode === "concourse" ? [map, machine, gates] : [board];
    return obstacles.some((element) => next.x + halfX > element.offsetLeft && next.x - halfX < element.offsetLeft + element.offsetWidth && next.y + halfY > element.offsetTop && next.y - halfY < element.offsetTop + element.offsetHeight);
  }
  function moveBy(dx, dy) {
    if (!canMove()) return;
    const nextX = { x: position.x + dx, y: position.y }, nextY = { x: position.x, y: position.y + dy };
    if (dx && !isBlocked(nextX)) position.x = nextX.x;
    if (dy) { nextY.x = position.x; if (!isBlocked(nextY)) position.y = nextY.y; }
    renderPlayer(); updateNearby();
  }
  function updateNearby() {
    nearMap = mode === "concourse" && distanceTo(map) < 68; nearMachine = mode === "concourse" && distanceTo(machine) < 68; nearGate = mode === "concourse" && distanceTo(gates) < 72;
    nearBoard = mode === "platform" && distanceTo(board) < 68; nearTrain = mode === "platform" && trainArrived && distanceTo(train) < 85;
    mapAction.hidden = !nearMap; machineAction.hidden = !nearMachine; gateAction.hidden = !nearGate; boardAction.hidden = !nearBoard; trainAction.hidden = !nearTrain;
  }
  function destination() { return destinations[destinationId]; }
  function fareTotal() { return destination().fare * passengers * (ticketType === "round-trip" ? 2 : 1); }

  function renderRouteMap() {
    overlay.hidden = false; pressed.clear();
    modalContent.innerHTML = `<section class="station-route-panel">${line("どちらまで行かれますか？", "Where are you traveling to?")}<div class="station-destination-grid">${Object.entries(destinations).map(([id, item]) => `<button type="button" data-station-destination="${id}"><span>${item.platform}</span><strong lang="ja">${item.ja}</strong><small>${item.en}</small><b>¥${item.fare}</b></button>`).join("")}</div></section>`;
  }
  function chooseDestination(id) {
    destinationId = id; const item = destination(); route.hidden = false; routeLabel.textContent = `${item.ja} · ${item.lineJa} · ${item.platform}番線`; gateLabel.textContent = `${item.platform}番線 · PLATFORM ${item.platform}`; overlay.hidden = true; showToast("次に券売機できっぷをお買いください");
  }
  function ticketSummary() { const item = destination(); return `<article class="station-ticket-summary"><div><span>目的地 / To</span><strong>${item.ja}</strong><small>${item.en}</small></div><p><span>きっぷ / Ticket</span><b>${ticketType === "round-trip" ? "往復 · Round trip" : "片道 · One way"}</b></p><p><span>人数 / Passengers</span><b>${passengers}</b></p><footer><span>合計 / Total</span><strong>¥${fareTotal().toLocaleString("en-US")}</strong></footer></article>`; }
  function renderMachine() {
    if (!destinationId) { renderRouteMap(); return; }
    let body = "";
    if (stage === "type") body = `${line("きっぷの種類をお選びください。", "Please choose a ticket type.")}<div class="checkout-actions"><button class="primary-button" type="button" data-station-ticket-type="one-way">片道 <small>One way</small></button><button class="secondary-button" type="button" data-station-ticket-type="round-trip">往復 <small>Round trip</small></button></div>`;
    else if (stage === "passengers") body = `${line("何名様ですか？", "How many passengers?")}<div class="station-passenger-grid">${[1, 2, 3].map((number) => `<button type="button" data-station-passengers="${number}"><strong>${number}</strong><small>${number === 1 ? "passenger" : "passengers"}</small></button>`).join("")}</div>`;
    else if (stage === "confirm") body = `${line("こちらでよろしいですか？", "Is this ticket correct?")}${ticketSummary()}<button class="primary-button" type="button" data-station-confirm>購入する <small>Purchase</small></button>`;
    else if (stage === "payment") body = `${line("お支払い方法をお選びください。", "Please choose a payment method.")}${ticketSummary()}<div class="market-payment-options">${payments.map((item) => `<button type="button" data-station-payment="${item.id}" ${paying ? "disabled" : ""}><span>${item.icon}</span><strong>${item.ja}</strong><small>${item.en}</small></button>`).join("")}</div>${paying ? '<div class="payment-pending">•••</div>' : ""}`;
    else body = `${line("きっぷをお取りください。", "Please take your ticket.")}<div class="station-paper-ticket"><span>${destination().lineJa}</span><strong>${destination().ja}</strong><small>${ticketType === "round-trip" ? "往復" : "片道"} · ¥${fareTotal()}</small><b>${destination().platform}番線</b></div><button class="primary-button" type="button" data-station-ticket-done>きっぷを取る <small>Take ticket</small></button>`;
    modalContent.innerHTML = `<section class="venue-dialogue station-dialogue">${body}</section>`;
  }
  function openMachine() { stage = hasTicket ? "complete" : "type"; overlay.hidden = false; pressed.clear(); renderMachine(); }
  function pay() { if (paying) return; paying = true; renderMachine(); setTimeout(() => { paying = false; hasTicket = true; stage = "complete"; renderMachine(); updateNearby(); }, 900); }
  function openGate() {
    overlay.hidden = false;
    if (!destinationId) modalContent.innerHTML = `<section class="venue-dialogue station-dialogue">${line("先に行き先をお調べください。", "Please check your route first.")}<button class="secondary-button" type="button" data-station-close-dialogue>閉じる <small>Close</small></button></section>`;
    else if (!hasTicket) modalContent.innerHTML = `<section class="venue-dialogue station-dialogue">${line("きっぷをお持ちですか？", "Do you have a ticket?")}<p class="station-help-copy">券売機でお買い求めください。<small>Please buy one from the ticket machine.</small></p><button class="secondary-button" type="button" data-station-close-dialogue>閉じる <small>Close</small></button></section>`;
    else modalContent.innerHTML = `<section class="venue-dialogue station-dialogue">${line("きっぷを入れてください。", "Please insert your ticket.")}<div class="station-gate-animation"><span>🎫</span><i></i></div><button class="primary-button" type="button" data-station-enter-platform>改札を通る <small>Pass through</small></button></section>`;
  }
  function enterPlatform() {
    mode = "platform"; hasTicket = false; room.className = "station-room is-platform"; concourse.hidden = true; platform.hidden = false; overlay.hidden = true; trainArrived = false; train.classList.remove("is-arrived"); trainLabel.textContent = "まもなく到着"; seconds = 8;
    const item = destination(); app.querySelector("[data-platform-number]").textContent = item.platform; app.querySelector("[data-platform-line]").textContent = item.lineJa; app.querySelector("[data-platform-direction]").textContent = `${item.direction} · ${item.en}`; waitLabel.textContent = `次の電車：${seconds}秒`;
    position = { x: room.clientWidth / 2, y: room.clientHeight - 62 }; renderPlayer(); updateNearby();
    clearInterval(countdownTimer); clearTimeout(arrivalTimer); countdownTimer = setInterval(() => { seconds -= 1; waitLabel.textContent = `次の電車：${Math.max(0, seconds)}秒`; }, 1000);
    arrivalTimer = setTimeout(() => { clearInterval(countdownTimer); trainArrived = true; train.classList.add("is-arrived"); trainLabel.textContent = `${item.ja}方面`; waitLabel.textContent = "電車が到着しました"; showToast("電車が到着しました"); updateNearby(); }, 8000);
  }
  function openBoard() { const item = destination(); overlay.hidden = false; modalContent.innerHTML = `<section class="venue-dialogue station-dialogue">${line(`${item.platform}番線、${item.lineJa}です。`, `Platform ${item.platform}, ${item.lineEn}.`)}<article class="station-platform-summary"><span>${item.direction}</span><strong>${item.ja}</strong><small>${item.en} · 約${item.minutes}分 / about ${item.minutes} min</small></article><button class="secondary-button" type="button" data-station-close-dialogue>閉じる <small>Close</small></button></section>`; }
  function boardTrain() {
    const item = destination(); overlay.hidden = false; modalContent.innerHTML = `<section class="venue-dialogue station-dialogue"><div class="station-traveling"><span></span><span></span><span></span></div>${line("電車が発車します。", "The train is departing.")}</section>`;
    setTimeout(() => { modalContent.innerHTML = `<section class="venue-dialogue station-dialogue">${line(`${item.ja}に到着しました。`, `You have arrived at ${item.en}.`)}<div class="station-arrival-mark">✓</div><button class="primary-button" type="button" data-station-finish>駅を出る <small>Exit station</small></button></section>`; }, 1800);
  }
  function closeOverlay() { if (overlay.hidden) return false; overlay.hidden = true; return true; }
  function interact() { if (!overlay.hidden) { closeOverlay(); return; } if (mode === "concourse") { if (nearMap) renderRouteMap(); else if (nearMachine) openMachine(); else if (nearGate) openGate(); } else { if (nearTrain) boardTrain(); else if (nearBoard) openBoard(); } }
  function loop(time) { const elapsed = Math.min((time - lastTime) / 1000 || 0, .04); lastTime = time; if (canMove() && pressed.size) { const vector = [...pressed].reduce((sum, d) => ({ x: sum.x + VECTORS[d].x, y: sum.y + VECTORS[d].y }), { x: 0, y: 0 }); const length = Math.hypot(vector.x, vector.y) || 1; moveBy(vector.x / length * MOVE_SPEED * elapsed, vector.y / length * MOVE_SPEED * elapsed); } requestAnimationFrame(loop); }
  function beginMove(direction, immediate = false) { if (!VECTORS[direction] || !canMove()) return; if (immediate && !pressed.has(direction)) moveBy(VECTORS[direction].x * 11, VECTORS[direction].y * 11); pressed.add(direction); }
  function stopMove(direction) { pressed.delete(direction); }

  map.addEventListener("click", () => nearMap && renderRouteMap()); machineAction.addEventListener("click", openMachine); gateAction.addEventListener("click", openGate); boardAction.addEventListener("click", openBoard); trainAction.addEventListener("click", boardTrain); app.querySelector("[data-station-close]").addEventListener("click", closeOverlay); overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(); });
  modalContent.addEventListener("click", (event) => {
    const destinationButton = event.target.closest("[data-station-destination]"), typeButton = event.target.closest("[data-station-ticket-type]"), passengersButton = event.target.closest("[data-station-passengers]"), payment = event.target.closest("[data-station-payment]");
    if (destinationButton) chooseDestination(destinationButton.dataset.stationDestination);
    else if (typeButton) { ticketType = typeButton.dataset.stationTicketType; stage = "passengers"; renderMachine(); }
    else if (passengersButton) { passengers = Number(passengersButton.dataset.stationPassengers); stage = "confirm"; renderMachine(); }
    else if (event.target.closest("[data-station-confirm]")) { stage = "payment"; renderMachine(); }
    else if (payment) pay();
    else if (event.target.closest("[data-station-ticket-done]")) { closeOverlay(); showToast(`${destination().platform}番線の改札へお進みください`); }
    else if (event.target.closest("[data-station-enter-platform]")) enterPlatform();
    else if (event.target.closest("[data-station-finish]")) {
      tripComplete = true; closeOverlay(); mode = "concourse"; room.className = "station-room is-concourse";
      concourse.hidden = false; platform.hidden = true; clearInterval(countdownTimer); clearTimeout(arrivalTimer);
      requestAnimationFrame(placeAtEntrance);
    }
    else if (event.target.closest("[data-station-close-dialogue]")) closeOverlay();
  });
  document.addEventListener("keydown", (event) => { if (!isActive() || app.dataset.inventoryOpen || event.target.matches("input, textarea, select")) return; const direction = MOVE_KEYS[event.key]; if (direction) { event.preventDefault(); beginMove(direction, true); return; } if (event.code === "Space" && !event.repeat) { event.preventDefault(); interact(); } });
  document.addEventListener("keyup", (event) => { const direction = MOVE_KEYS[event.key]; if (direction) stopMove(direction); });
  app.querySelectorAll("[data-station-direction]").forEach((button) => { const direction = button.dataset.stationDirection; button.addEventListener("pointerdown", (event) => { event.preventDefault(); beginMove(direction, true); button.setPointerCapture?.(event.pointerId); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => button.addEventListener(name, () => stopMove(direction))); });
  window.addEventListener("blur", () => pressed.clear()); window.addEventListener("resize", () => { if (!roomSize.width) return; const next = { width: room.clientWidth, height: room.clientHeight }; position.x *= next.width / roomSize.width; position.y *= next.height / roomSize.height; roomSize = next; renderPlayer(); updateNearby(); });
  function start() { if (tripComplete) { destinationId = null; ticketType = "one-way"; passengers = 1; hasTicket = false; tripComplete = false; route.hidden = true; gateLabel.textContent = "改札 · GATES"; } mode = "concourse"; room.className = "station-room is-concourse"; concourse.hidden = false; platform.hidden = true; clearInterval(countdownTimer); clearTimeout(arrivalTimer); closeOverlay(); requestAnimationFrame(placeAtEntrance); }
  requestAnimationFrame(loop);
  return { start, closeOverlay };
}
