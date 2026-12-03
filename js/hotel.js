const MOVE_SPEED = 235;
const MOVE_KEYS = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
const VECTORS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const payments = [{ id: "cash", icon: "¥", ja: "現金", en: "Cash" }, { id: "card", icon: "▰", ja: "カード", en: "Card" }, { id: "mobile", icon: "▣", ja: "スマホ決済", en: "Mobile Payment" }];
const roomRates = { single: { ja: "シングル", en: "Single", price: 9200 }, double: { ja: "ダブル", en: "Double", price: 12800 }, twin: { ja: "ツイン", en: "Twin", price: 14500 } };

export function initializeHotel(app, { inventory }) {
  const scene = app.querySelector('[data-scene="hotel"]');
  const room = app.querySelector("[data-hotel-room]");
  const lobby = app.querySelector("[data-hotel-lobby]");
  const guestRoom = app.querySelector("[data-hotel-guest-room]");
  const player = app.querySelector("[data-hotel-player]");
  const desk = app.querySelector("[data-hotel-desk]"), deskAction = app.querySelector("[data-hotel-desk-action]");
  const elevator = app.querySelector("[data-hotel-elevator]"), elevatorAction = app.querySelector("[data-hotel-elevator-action]");
  const bed = app.querySelector("[data-hotel-bed]"), bedAction = app.querySelector("[data-hotel-bed-action]"), restProgressEl = app.querySelector("[data-hotel-rest-progress]");
  const phone = app.querySelector("[data-hotel-phone]"), phoneAction = app.querySelector("[data-hotel-phone-action]");
  const thermostat = app.querySelector("[data-hotel-thermostat]"), thermostatAction = app.querySelector("[data-hotel-thermostat-action]"), temperatureEl = app.querySelector("[data-hotel-temperature]");
  const roomDoor = app.querySelector("[data-hotel-room-door]"), roomDoorAction = app.querySelector("[data-hotel-room-door-action]");
  const towels = app.querySelector("[data-hotel-towels]");
  const overlay = app.querySelector("[data-hotel-overlay]"), modalContent = app.querySelector("[data-hotel-modal-content]"), toast = app.querySelector("[data-hotel-toast]");
  const pressed = new Set();
  let mode = "lobby", position = { x: 0, y: 0 }, roomSize = { width: 0, height: 0 }, nearDesk = false, nearElevator = false, nearBed = false, nearPhone = false, nearThermostat = false, nearRoomDoor = false;
  let checkedIn = false, slept = false, checkoutComplete = false, stage = "reservation", hasReservation = true, guestName = "", nights = 1, roomType = "single", smoking = false, minibar = false, paying = false, temperature = 22, resting = false, restProgress = 0, lastTime = performance.now(), toastTimer;
  if (!scene) return { start() {}, closeOverlay() { return false; } };

  function line(ja, en) { return `<div class="conversation-line"><h2 class="dialogue-primary" lang="ja">${ja}</h2><p class="dialogue-translation" lang="en">${en}</p></div>`; }
  function isActive() { return !scene.hidden; }
  function canMove() { return isActive() && overlay.hidden && !inventory.isOpen(); }
  function renderPlayer() { player.style.setProperty("--hotel-player-x", `${position.x}px`); player.style.setProperty("--hotel-player-y", `${position.y}px`); }
  function distanceTo(element) { const x = Math.max(element.offsetLeft, Math.min(position.x, element.offsetLeft + element.offsetWidth)); const y = Math.max(element.offsetTop, Math.min(position.y, element.offsetTop + element.offsetHeight)); return Math.hypot(position.x - x, position.y - y); }
  function showToast(message) { clearTimeout(toastTimer); toast.textContent = message; toast.hidden = false; toastTimer = setTimeout(() => { toast.hidden = true; }, 1800); }
  function placeAtEntrance() { roomSize = { width: room.clientWidth, height: room.clientHeight }; position = { x: room.clientWidth / 2, y: room.clientHeight - 62 }; renderPlayer(); updateNearby(); }
  function isBlocked(next) {
    const halfX = 18, halfY = 25;
    if (next.x - halfX < 8 || next.x + halfX > room.clientWidth - 8 || next.y - halfY < 8 || next.y + halfY > room.clientHeight - 8) return true;
    const obstacles = mode === "lobby" ? [desk, elevator] : [bed];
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
    nearDesk = mode === "lobby" && distanceTo(desk) < 82; nearElevator = mode === "lobby" && distanceTo(elevator) < 70;
    nearBed = mode === "room" && distanceTo(bed) < 70; nearPhone = mode === "room" && distanceTo(phone) < 62; nearThermostat = mode === "room" && distanceTo(thermostat) < 62; nearRoomDoor = mode === "room" && distanceTo(roomDoor) < 65;
    deskAction.hidden = !nearDesk; elevatorAction.hidden = !(nearElevator && checkedIn && !checkoutComplete); bedAction.hidden = !(nearBed && !slept); phoneAction.hidden = !nearPhone; thermostatAction.hidden = !nearThermostat; roomDoorAction.hidden = !nearRoomDoor;
  }
  function baseTotal() { return roomRates[roomType].price * nights + (minibar ? 600 : 0); }

  function renderFrontDesk() {
    let body = "";
    if (stage === "reservation") body = `${line("ご予約はございますか？", "Do you have a reservation?")}<div class="checkout-actions"><button class="primary-button" type="button" data-hotel-reservation="yes">はい <small>Yes</small></button><button class="secondary-button" type="button" data-hotel-reservation="no">いいえ <small>No, I need a room</small></button></div>`;
    else if (stage === "name") body = `${line("ご予約のお名前をお願いします。", "May I have the name on the reservation?")}<form class="hotel-name-form" data-hotel-name-form><input type="text" data-hotel-name-input autocomplete="off" aria-label="Reservation name" placeholder="Alex" maxlength="30"><button class="primary-button" type="submit">確認する <small>Confirm</small></button></form>`;
    else if (stage === "nights") body = `${line("何泊のご予定ですか？", "How many nights will you be staying?")}<div class="hotel-choice-grid">${[1, 2, 3].map((value) => `<button type="button" data-hotel-nights="${value}"><strong>${value}</strong><small>${value === 1 ? "night" : "nights"}</small></button>`).join("")}</div>`;
    else if (stage === "room-type") body = `${line("お部屋のタイプはいかがなさいますか？", "What type of room would you like?")}<div class="hotel-room-grid">${Object.entries(roomRates).map(([id, item]) => `<button type="button" data-hotel-room-type="${id}"><strong lang="ja">${item.ja}</strong><small>${item.en}</small><b>¥${item.price.toLocaleString("en-US")} / night</b></button>`).join("")}</div>`;
    else if (stage === "smoking") body = `${line("禁煙のお部屋でよろしいですか？", "Would you like a non-smoking room?")}<div class="checkout-actions"><button class="primary-button" type="button" data-hotel-smoking="no">禁煙 <small>Non-smoking</small></button><button class="secondary-button" type="button" data-hotel-smoking="yes">喫煙 <small>Smoking</small></button></div>`;
    else if (stage === "confirm") body = `${line("こちらの内容でよろしいですか？", "Would you like to confirm this stay?")}<article class="hotel-booking-summary"><p><span>お名前 / Name</span><b>${guestName || "Walk-in guest"}</b></p><p><span>お部屋 / Room</span><b>${roomRates[roomType].ja} · ${smoking ? "喫煙" : "禁煙"}</b></p><p><span>ご宿泊 / Stay</span><b>${nights} night${nights > 1 ? "s" : ""}</b></p><footer><span>予定金額 / Estimated</span><strong>¥${baseTotal().toLocaleString("en-US")}</strong></footer></article><button class="primary-button" type="button" data-hotel-confirm>チェックイン <small>Check in</small></button>`;
    else if (stage === "key") body = `${line("お部屋は502号室です。", "Your room is 502.")}<div class="hotel-key-card"><span>ROOM</span><strong>502</strong><small>5F</small></div><p class="hotel-direction">エレベーターは左手にございます。<small>The elevator is on your left.</small></p><button class="primary-button" type="button" data-hotel-key-done>ありがとうございます <small>Thank you</small></button>`;
    else if (stage === "reminder") body = `${line("502号室をご用意しております。", "Room 502 is ready for you.")}<p class="hotel-direction">左手のエレベーターをご利用ください。<small>Please use the elevator on your left.</small></p><button class="secondary-button" type="button" data-hotel-close-dialogue>閉じる <small>Close</small></button>`;
    modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${body}</section>`;
  }
  function openDesk() {
    if (checkoutComplete) { modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${line("ありがとうございました。またお越しくださいませ。", "Thank you very much. Please stay with us again.")}</section>`; overlay.hidden = false; return; }
    if (slept) { stage = "extras"; renderCheckout(); }
    else { stage = checkedIn ? "reminder" : "reservation"; renderFrontDesk(); }
    overlay.hidden = false; pressed.clear();
  }
  function renderCheckout() {
    let body = "";
    if (stage === "extras") body = `${line("追加のご利用はございますか？", "Did you use anything from the minibar?")}<div class="checkout-actions"><button class="secondary-button" type="button" data-hotel-minibar="yes">はい <small>Yes · ¥600</small></button><button class="primary-button" type="button" data-hotel-minibar="no">いいえ <small>No</small></button></div>`;
    else if (stage === "checkout-payment") body = `${line("お支払い方法はいかがなさいますか？", "How would you like to pay?")}<article class="hotel-booking-summary"><p><span>${roomRates[roomType].en} × ${nights}</span><b>¥${(roomRates[roomType].price * nights).toLocaleString("en-US")}</b></p>${minibar ? '<p><span>Minibar</span><b>¥600</b></p>' : ""}<footer><span>合計 / Total</span><strong>¥${baseTotal().toLocaleString("en-US")}</strong></footer></article><div class="market-payment-options">${payments.map((item) => `<button type="button" data-hotel-payment="${item.id}" ${paying ? "disabled" : ""}><span>${item.icon}</span><strong>${item.ja}</strong><small>${item.en}</small></button>`).join("")}</div>${paying ? '<div class="payment-pending">•••</div>' : ""}`;
    else body = `${line("チェックアウトが完了しました。", "Your check-out is complete.")}<div class="hotel-payment-success">✓</div><p class="hotel-direction">お気をつけてお帰りください。<small>Have a safe trip.</small></p>`;
    modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${body}</section>`;
  }
  function completeCheckIn() { checkedIn = true; stage = "key"; renderFrontDesk(); updateNearby(); }
  function enterGuestRoom() { mode = "room"; room.className = "hotel-room is-guest-room"; lobby.hidden = true; guestRoom.hidden = false; overlay.hidden = true; position = { x: room.clientWidth / 2, y: room.clientHeight - 62 }; renderPlayer(); updateNearby(); }
  function returnToLobby() { mode = "lobby"; room.className = "hotel-room is-lobby"; lobby.hidden = false; guestRoom.hidden = true; resting = false; placeAtEntrance(); showToast(slept ? "フロントでチェックアウトしてください" : "ロビーに戻りました"); }

  function openPhone() { overlay.hidden = false; modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${line("フロントでございます。", "Front desk. How may I help you?")}<div class="hotel-request-grid"><button type="button" data-hotel-request="towels">タオルをお願いします <small>Extra towels, please</small></button><button type="button" data-hotel-request="wifi">Wi-Fiのパスワードを教えてください <small>May I have the Wi-Fi password?</small></button><button type="button" data-hotel-request="late">レイトチェックアウトはできますか？ <small>Is late check-out available?</small></button></div></section>`; }
  function answerRequest(request) {
    const responses = { towels: ["かしこまりました。すぐにお持ちします。", "Certainly. We’ll bring them right away."], wifi: ["パスワードは SAKURA502 です。", "The password is SAKURA502."], late: ["正午まで延長できます。", "We can extend your check-out until noon."] };
    const response = responses[request]; modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${line(response[0], response[1])}<button class="primary-button" type="button" data-hotel-close-dialogue>ありがとうございます <small>Thank you</small></button></section>`;
    if (request === "towels") setTimeout(() => { towels.hidden = false; showToast("タオルが届きました"); }, 4500);
  }
  function openThermostat() { overlay.hidden = false; renderThermostat(); }
  function renderThermostat() { modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${line("室温を調整します。", "Adjust the room temperature.")}<div class="hotel-temperature-control"><button type="button" data-hotel-temp="down">−</button><strong>${temperature}°C</strong><button type="button" data-hotel-temp="up">＋</button></div></section>`; }
  function finishRest() { resting = false; slept = true; restProgress = 1; overlay.hidden = false; modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${line("おはようございます。", "Good morning.")}<p class="hotel-direction">フロントでチェックアウトできます。<small>You can now check out at the front desk.</small></p><button class="primary-button" type="button" data-hotel-close-dialogue>起きる <small>Get up</small></button></section>`; updateNearby(); }
  function pay() { if (paying) return; paying = true; renderCheckout(); setTimeout(() => { paying = false; checkoutComplete = true; checkedIn = false; stage = "checkout-complete"; renderCheckout(); updateNearby(); }, 900); }
  function closeOverlay() { if (overlay.hidden) return false; overlay.hidden = true; return true; }
  function interact() { if (!overlay.hidden) { closeOverlay(); return; } if (mode === "lobby") { if (nearDesk) openDesk(); else if (nearElevator && checkedIn) enterGuestRoom(); } else { if (nearPhone) openPhone(); else if (nearThermostat) openThermostat(); else if (nearRoomDoor) returnToLobby(); } }

  function loop(time) {
    const elapsed = Math.min((time - lastTime) / 1000 || 0, .04); lastTime = time;
    if (canMove() && pressed.size) { const vector = [...pressed].reduce((sum, d) => ({ x: sum.x + VECTORS[d].x, y: sum.y + VECTORS[d].y }), { x: 0, y: 0 }); const length = Math.hypot(vector.x, vector.y) || 1; moveBy(vector.x / length * MOVE_SPEED * elapsed, vector.y / length * MOVE_SPEED * elapsed); }
    if (resting && nearBed && !slept && overlay.hidden) { restProgress = Math.min(1, restProgress + elapsed / 3); restProgressEl.style.setProperty("--rest-progress", `${restProgress * 360}deg`); if (restProgress >= 1) finishRest(); }
    requestAnimationFrame(loop);
  }
  function beginMove(direction, immediate = false) { if (!VECTORS[direction] || !canMove()) return; if (immediate && !pressed.has(direction)) moveBy(VECTORS[direction].x * 11, VECTORS[direction].y * 11); pressed.add(direction); }
  function stopMove(direction) { pressed.delete(direction); }

  deskAction.addEventListener("click", openDesk); elevatorAction.addEventListener("click", enterGuestRoom); phoneAction.addEventListener("click", openPhone); thermostatAction.addEventListener("click", openThermostat); roomDoorAction.addEventListener("click", returnToLobby); app.querySelector("[data-hotel-close]").addEventListener("click", closeOverlay); overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(); });
  modalContent.addEventListener("submit", (event) => { if (!event.target.matches("[data-hotel-name-form]")) return; event.preventDefault(); const value = event.target.querySelector("[data-hotel-name-input]").value.trim(); if (!value) return; guestName = value; stage = "nights"; renderFrontDesk(); });
  modalContent.addEventListener("click", (event) => {
    const reservation = event.target.closest("[data-hotel-reservation]"), nightsButton = event.target.closest("[data-hotel-nights]"), roomButton = event.target.closest("[data-hotel-room-type]"), smokingButton = event.target.closest("[data-hotel-smoking]"), minibarButton = event.target.closest("[data-hotel-minibar]"), payment = event.target.closest("[data-hotel-payment]"), request = event.target.closest("[data-hotel-request]"), temp = event.target.closest("[data-hotel-temp]");
    if (reservation) { hasReservation = reservation.dataset.hotelReservation === "yes"; guestName = hasReservation ? "" : "Walk-in guest"; stage = hasReservation ? "name" : "nights"; renderFrontDesk(); }
    else if (nightsButton) { nights = Number(nightsButton.dataset.hotelNights); stage = "room-type"; renderFrontDesk(); }
    else if (roomButton) { roomType = roomButton.dataset.hotelRoomType; stage = "smoking"; renderFrontDesk(); }
    else if (smokingButton) { smoking = smokingButton.dataset.hotelSmoking === "yes"; stage = "confirm"; renderFrontDesk(); }
    else if (event.target.closest("[data-hotel-confirm]")) completeCheckIn();
    else if (event.target.closest("[data-hotel-key-done]")) { closeOverlay(); showToast("左手のエレベーターへお進みください"); }
    else if (minibarButton) { minibar = minibarButton.dataset.hotelMinibar === "yes"; stage = "checkout-payment"; renderCheckout(); }
    else if (payment) pay();
    else if (request) answerRequest(request.dataset.hotelRequest);
    else if (temp) { temperature = Math.max(18, Math.min(28, temperature + (temp.dataset.hotelTemp === "up" ? 1 : -1))); temperatureEl.textContent = `${temperature}°C`; renderThermostat(); }
    else if (event.target.closest("[data-hotel-close-dialogue]")) closeOverlay();
  });
  document.addEventListener("keydown", (event) => { if (!isActive() || app.dataset.inventoryOpen || event.target.matches("input, textarea, select")) return; const direction = MOVE_KEYS[event.key]; if (direction) { event.preventDefault(); beginMove(direction, true); return; } if ((event.key === "e" || event.key === "E") && !event.repeat) { event.preventDefault(); if (mode === "room" && nearBed && !slept && overlay.hidden) resting = true; else interact(); } });
  document.addEventListener("keyup", (event) => { const direction = MOVE_KEYS[event.key]; if (direction) stopMove(direction); if (event.key === "e" || event.key === "E") resting = false; });
  app.querySelectorAll("[data-hotel-direction]").forEach((button) => { const direction = button.dataset.hotelDirection; button.addEventListener("pointerdown", (event) => { event.preventDefault(); beginMove(direction, true); button.setPointerCapture?.(event.pointerId); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => button.addEventListener(name, () => stopMove(direction))); });
  window.addEventListener("blur", () => { pressed.clear(); resting = false; }); window.addEventListener("resize", () => { if (!roomSize.width) return; const next = { width: room.clientWidth, height: room.clientHeight }; position.x *= next.width / roomSize.width; position.y *= next.height / roomSize.height; roomSize = next; renderPlayer(); updateNearby(); });
  function start() { mode = "lobby"; room.className = "hotel-room is-lobby"; lobby.hidden = false; guestRoom.hidden = true; closeOverlay(); requestAnimationFrame(placeAtEntrance); }
  requestAnimationFrame(loop);
  return { start, closeOverlay };
}
