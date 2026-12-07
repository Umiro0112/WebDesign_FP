import { venueConfigs, venueProductById, productsForVenueZone } from "./venue-data.js?v=20261207-9";

const MOVE_SPEED = 235;
const MOVE_KEYS = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
const VECTORS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const commonSpeech = {
  payment: { ja: "お支払い方法はいかがなさいますか？", en: "How would you like to pay?" },
  full: { ja: "バッグに空きがありません。", en: "There is not enough room in your backpack." },
  thanks: { ja: "ありがとうございました。またお越しくださいませ。", en: "Thank you very much. Please come again." },
};
const paymentMethods = [{ id: "cash", icon: "¥", ja: "現金", en: "Cash" }, { id: "card", icon: "▰", ja: "カード", en: "Card" }, { id: "mobile", icon: "▣", ja: "スマホ決済", en: "Mobile Payment" }];
const cafeSprites = { "cafe-latte": 0, "iced-coffee": 1, cheesecake: 2 };

function distanceToRect(rect, point) { const x = Math.max(rect.left, Math.min(point.x, rect.right)); const y = Math.max(rect.top, Math.min(point.y, rect.bottom)); return Math.hypot(point.x - x, point.y - y); }

export function initializeVenue(app, { inventory }) {
  const scene = app.querySelector('[data-scene="venue"]');
  const room = app.querySelector("[data-venue-room]");
  const player = app.querySelector("[data-venue-player]");
  const playerBody = player?.querySelector("span");
  const zones = [...app.querySelectorAll("[data-venue-zone]")];
  const counter = app.querySelector("[data-venue-counter]");
  const counterLabel = app.querySelector("[data-venue-counter-label]");
  const counterAction = app.querySelector("[data-venue-counter-action]");
  const pickup = app.querySelector("[data-venue-pickup]");
  const pickupAction = app.querySelector("[data-venue-pickup-action]");
  const readyItem = app.querySelector("[data-venue-ready-item]");
  const nearbyAction = app.querySelector("[data-venue-nearby-action]");
  const staff = app.querySelector("[data-venue-staff]");
  const overlay = app.querySelector("[data-venue-overlay]");
  const modalContent = app.querySelector("[data-venue-modal-content]");
  const closeButton = app.querySelector("[data-venue-close]");
  const toast = app.querySelector("[data-venue-toast]");
  const pressedDirections = new Set();
  let config = null;
  let venueId = null;
  let position = { x: 0, y: 0 };
  let roomSize = { width: 0, height: 0 };
  let nearestZone = null;
  let nearCounter = false;
  let nearPickup = false;
  let selectedZone = null;
  let selectedProduct = null;
  let pendingPickup = null;
  let pickupReady = false;
  let overlayMode = null;
  let counterStage = "question";
  let sizeChoice = "M";
  let milkChoice = "Regular milk";
  let paymentProcessing = false;
  let previousMoveTime = performance.now();
  let toastTimer = null;

  if (!scene || !room || !player || !overlay || !modalContent) return { start() {}, closeOverlay() { return false; } };

  function lineMarkup(line) { return `<div class="conversation-line"><h2 class="dialogue-primary" lang="ja">${line.ja}</h2><p class="dialogue-translation" lang="en">${line.en}</p></div>`; }
  function bounds(element) { return { left: element.offsetLeft, top: element.offsetTop, right: element.offsetLeft + element.offsetWidth, bottom: element.offsetTop + element.offsetHeight }; }
  function activeZones() { return zones.filter((zone) => !zone.hidden); }
  function isActive() { return !scene.hidden; }
  function canMove() { return isActive() && overlay.hidden && !inventory.isOpen(); }
  function renderPlayer() { player.style.setProperty("--venue-player-x", `${position.x}px`); player.style.setProperty("--venue-player-y", `${position.y}px`); }
  function placeAtEntrance() { roomSize = { width: room.clientWidth, height: room.clientHeight }; position = { x: room.clientWidth / 2, y: room.clientHeight - 62 }; renderPlayer(); updateNearby(); }
  function showToast(message) { clearTimeout(toastTimer); toast.textContent = message; toast.hidden = false; toastTimer = setTimeout(() => { toast.hidden = true; }, 1_700); }

  function isBlocked(next) {
    const hx = playerBody.offsetWidth / 2 + 5, hy = playerBody.offsetHeight / 2 + 5;
    if (next.x - hx < 8 || next.x + hx > room.clientWidth - 8 || next.y - hy < 8 || next.y + hy > room.clientHeight - 8) return true;
    return [...activeZones(), counter, ...(pickup.hidden ? [] : [pickup])].some((element) => { const rect = bounds(element); return next.x + hx > rect.left && next.x - hx < rect.right && next.y + hy > rect.top && next.y - hy < rect.bottom; });
  }
  function moveBy(dx, dy) {
    if (!canMove()) return;
    const nx = { x: position.x + dx, y: position.y }, ny = { x: position.x, y: position.y + dy };
    if (dx && !isBlocked(nx)) position.x = nx.x;
    if (dy) { ny.x = position.x; if (!isBlocked(ny)) position.y = ny.y; }
    renderPlayer(); updateNearby();
  }

  function updateNearby() {
    nearestZone = null; nearCounter = false; nearPickup = false;
    let distance = Infinity;
    activeZones().forEach((zone) => { const d = distanceToRect(bounds(zone), position); if (d < distance) { distance = d; nearestZone = zone; } });
    if (distance > 62) nearestZone = null;
    nearCounter = distanceToRect(bounds(counter), position) <= 70;
    nearPickup = !pickup.hidden && distanceToRect(bounds(pickup), position) <= 66;
    nearbyAction.hidden = !nearestZone; counterAction.hidden = !nearCounter; pickupAction.hidden = !(nearPickup && pickupReady);
    if (nearestZone) { const rect = bounds(nearestZone); nearbyAction.style.left = `${Math.min(room.clientWidth - 130, Math.max(130, rect.left + (rect.right - rect.left) / 2))}px`; nearbyAction.style.top = `${Math.max(65, rect.bottom + 10)}px`; }
  }

  function renderZone() {
    const zone = config.zones[selectedZone];
    const products = productsForVenueZone(venueId, zone.id);
    const cafeArt = (item, className = "") => {
      const index = cafeSprites[item.id] ?? 0;
      return `<span class="cafe-menu-art ${className}" role="img" aria-label="${item.en}" style="--cafe-sprite-x:${index * 50}%"></span>`;
    };
    const display = venueId === "cafe"
      ? `<div class="cafe-paper-menu"><header><p>喫茶ひなた</p><h2>お品書き</h2><small>COFFEE · SWEETS</small></header><div class="cafe-menu-cards">${products.map((item) => `<button class="cafe-menu-card${selectedProduct?.id === item.id ? " is-selected" : ""}" type="button" data-venue-product="${item.id}">${cafeArt(item)}<span><strong lang="ja">${item.ja}</strong><small lang="en">${item.en}</small></span><b>¥${item.price.toLocaleString("en-US")}</b></button>`).join("")}</div></div>`
      : `<div class="fixture-image" style="background-image:url('${zone.image}')">${products.map((item) => `<button class="product-hotspot${selectedProduct?.id === item.id ? " is-selected" : ""}" type="button" data-venue-product="${item.id}" aria-label="${item.en}" style="--x:${item.x}%;--y:${item.y}%;--w:${item.w}%;--h:${item.h}%"></button>`).join("")}</div>`;
    const detailArt = selectedProduct ? (venueId === "cafe" ? cafeArt(selectedProduct, "is-detail") : `<span class="product-detail-icon">${selectedProduct.icon}</span>`) : "";
    modalContent.innerHTML = `<div class="market-product-layout"><section class="fixture-view"><header><p class="eyebrow">${zone.label}</p></header>${display}</section><aside class="product-detail">${selectedProduct ? `${detailArt}<h2 lang="ja">${selectedProduct.ja}</h2><p class="product-english">${selectedProduct.en}</p><strong>¥${selectedProduct.price.toLocaleString("en-US")}</strong><p lang="ja">${selectedProduct.description}</p><small>${selectedProduct.descriptionEn}</small><button class="primary-button venue-select-product" type="button" data-venue-select>これにする <small>Choose</small></button>` : '<span class="selection-cue">＋</span>'}</aside></div>`;
  }

  function productCard() { return selectedProduct ? `<article class="venue-selected-item"><span>${selectedProduct.icon}</span><div><strong lang="ja">${selectedProduct.ja}</strong><small>${selectedProduct.en}</small></div><b>¥${selectedProduct.price.toLocaleString("en-US")}</b></article>` : ""; }
  function paymentMarkup() { return `${lineMarkup(commonSpeech.payment)}<div class="market-payment-options">${paymentMethods.map((method) => `<button type="button" data-venue-payment="${method.id}" ${paymentProcessing ? "disabled" : ""}><span>${method.icon}</span><strong>${method.ja}</strong><small>${method.en}</small></button>`).join("")}</div>${paymentProcessing ? '<div class="payment-pending">•••</div>' : ""}`; }
  function renderCounter() {
    let body = "";
    if (counterStage === "question" && !selectedProduct) {
      const recommendations = config.recommendations || productsForVenueZone(venueId, config.zones[0].id).slice(0, 3).map((item) => ({ label: `${item.ja} / ${item.en}`, productId: item.id }));
      body = `${lineMarkup(config.greeting)}<div class="venue-recommendations">${recommendations.map((choice) => `<button type="button" data-venue-recommend="${choice.productId}">${choice.label}</button>`).join("")}</div>`;
    } else if (counterStage === "question") body = `${lineMarkup(config.confirm)}${productCard()}<div class="checkout-actions"><button class="primary-button" type="button" data-venue-confirm>はい <small>Yes</small></button><button class="secondary-button" type="button" data-venue-review>もう一度見る <small>Review</small></button><button class="text-button" type="button" data-venue-not-yet>まだです / Not Yet</button></div>`;
    else if (counterStage === "size") body = `${lineMarkup({ ja: "サイズはいかがなさいますか？", en: "What size would you like?" })}<div class="venue-choice-grid">${["S", "M", "L"].map((value) => `<button type="button" data-venue-size="${value}">${value}</button>`).join("")}</div>`;
    else if (counterStage === "milk") body = `${lineMarkup({ ja: "ミルクをお選びください。", en: "Which milk would you like?" })}<div class="venue-choice-grid">${["Regular milk", "Oat milk", "Soy milk"].map((value) => `<button type="button" data-venue-milk="${value}">${value}</button>`).join("")}</div>`;
    else if (counterStage === "payment") body = paymentMarkup();
    else if (counterStage === "full") body = `${lineMarkup(commonSpeech.full)}<button class="secondary-button" type="button" data-venue-not-yet>閉じる <small>Close</small></button>`;
    else if (counterStage === "complete") body = `${lineMarkup(commonSpeech.thanks)}<div class="market-payment-success">✓</div>`;
    modalContent.innerHTML = `<section class="venue-dialogue">${body}</section>`;
  }

  function openZone(index) { selectedZone = index; selectedProduct = null; overlayMode = "zone"; overlay.hidden = false; pressedDirections.clear(); renderZone(); }
  function openCounter() { overlayMode = "counter"; counterStage = "question"; paymentProcessing = false; overlay.hidden = false; pressedDirections.clear(); renderCounter(); }
  function openPickup() { if (!pickupReady || !pendingPickup) return; overlayMode = "pickup"; overlay.hidden = false; modalContent.innerHTML = `<section class="venue-dialogue">${lineMarkup(config.ready)}${productCardFor(pendingPickup)}<button class="primary-button" type="button" data-venue-pickup-confirm>受け取る <small>Pick Up</small></button></section>`; }
  function productCardFor(item) { return `<article class="venue-selected-item"><span>${item.icon}</span><div><strong lang="ja">${item.ja}</strong><small>${item.en}</small></div></article>`; }
  function closeOverlay() { if (overlay.hidden) return false; overlay.hidden = true; overlayMode = null; return true; }

  function confirmSelection() {
    if (!selectedProduct) return;
    if (venueId === "cafe" && selectedProduct.type === "drink") counterStage = "size"; else counterStage = "payment";
    renderCounter();
  }
  function beginPayment() {
    if (paymentProcessing || !selectedProduct) return;
    if (!inventory.canAdd([{ productId: selectedProduct.id, quantity: 1 }])) { counterStage = "full"; renderCounter(); return; }
    paymentProcessing = true; renderCounter();
    const purchased = selectedProduct;
    setTimeout(() => {
      paymentProcessing = false;
      if (venueId === "cafe") {
        pendingPickup = purchased; pickupReady = false; selectedProduct = null; closeOverlay(); staff.classList.add("is-busy"); showToast(config.waiting.ja);
        setTimeout(() => { pickupReady = true; readyItem.hidden = false; readyItem.textContent = pendingPickup.icon; staff.classList.remove("is-busy"); showToast(config.ready.ja); updateNearby(); }, 6_000);
      } else {
        inventory.addPurchased([{ productId: purchased.id, quantity: 1 }]); selectedProduct = null; counterStage = "complete"; renderCounter();
      }
    }, 900);
  }
  function collectPickup() {
    if (!pendingPickup || !inventory.addPurchased([{ productId: pendingPickup.id, quantity: 1 }])) { modalContent.innerHTML = `<section class="venue-dialogue">${lineMarkup(commonSpeech.full)}</section>`; return; }
    showToast(`受け取りました：${pendingPickup.ja}`); pendingPickup = null; pickupReady = false; readyItem.hidden = true; closeOverlay(); updateNearby();
  }

  function interact() { if (!overlay.hidden) { closeOverlay(); return; } if (nearPickup && pickupReady) openPickup(); else if (nearCounter) openCounter(); else if (nearestZone) openZone(Number(nearestZone.dataset.venueZone)); }
  function movementLoop(time) { const elapsed = Math.min((time - previousMoveTime) / 1000 || 0, .04); previousMoveTime = time; if (canMove() && pressedDirections.size) { const vector = [...pressedDirections].reduce((sum, d) => ({ x: sum.x + VECTORS[d].x, y: sum.y + VECTORS[d].y }), { x: 0, y: 0 }); const length = Math.hypot(vector.x, vector.y) || 1; moveBy(vector.x / length * MOVE_SPEED * elapsed, vector.y / length * MOVE_SPEED * elapsed); } requestAnimationFrame(movementLoop); }
  function beginMove(direction, immediate = false) { if (!VECTORS[direction] || !canMove()) return; if (immediate && !pressedDirections.has(direction)) moveBy(VECTORS[direction].x * 11, VECTORS[direction].y * 11); pressedDirections.add(direction); }
  function stopMove(direction) { pressedDirections.delete(direction); }

  zones.forEach((zone) => zone.addEventListener("click", () => { if (nearestZone === zone && canMove()) openZone(Number(zone.dataset.venueZone)); }));
  nearbyAction.addEventListener("click", () => nearestZone && openZone(Number(nearestZone.dataset.venueZone)));
  counterAction.addEventListener("click", openCounter); pickupAction.addEventListener("click", openPickup); closeButton.addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(); });
  modalContent.addEventListener("click", (event) => {
    const productButton = event.target.closest("[data-venue-product]"), recommend = event.target.closest("[data-venue-recommend]"), payment = event.target.closest("[data-venue-payment]");
    if (productButton) { selectedProduct = venueProductById(productButton.dataset.venueProduct); renderZone(); }
    else if (event.target.closest("[data-venue-select]")) { closeOverlay(); showToast(`選びました：${selectedProduct.ja}`); }
    else if (recommend) { selectedProduct = venueProductById(recommend.dataset.venueRecommend); renderCounter(); }
    else if (event.target.closest("[data-venue-confirm]")) confirmSelection();
    else if (event.target.closest("[data-venue-review]")) { closeOverlay(); }
    else if (event.target.closest("[data-venue-not-yet]")) closeOverlay();
    else if (event.target.closest("[data-venue-size]")) { sizeChoice = event.target.closest("[data-venue-size]").dataset.venueSize; counterStage = "milk"; renderCounter(); }
    else if (event.target.closest("[data-venue-milk]")) { milkChoice = event.target.closest("[data-venue-milk]").dataset.venueMilk; counterStage = "payment"; renderCounter(); }
    else if (payment) beginPayment(payment.dataset.venuePayment);
    else if (event.target.closest("[data-venue-pickup-confirm]")) collectPickup();
  });
  document.addEventListener("keydown", (event) => { if (!isActive() || app.dataset.inventoryOpen || event.target.matches("input, textarea, select")) return; const direction = MOVE_KEYS[event.key]; if (direction) { if (canMove()) { event.preventDefault(); beginMove(direction, true); } return; } if (event.code === "Space" && !event.repeat) { event.preventDefault(); interact(); } });
  document.addEventListener("keyup", (event) => { const direction = MOVE_KEYS[event.key]; if (direction) stopMove(direction); });
  app.querySelectorAll("[data-venue-direction]").forEach((button) => { const direction = button.dataset.venueDirection; button.addEventListener("pointerdown", (event) => { event.preventDefault(); beginMove(direction, true); button.setPointerCapture?.(event.pointerId); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => button.addEventListener(name, () => stopMove(direction))); });
  window.addEventListener("blur", () => pressedDirections.clear());
  window.addEventListener("resize", () => { if (!roomSize.width) return; const next = { width: room.clientWidth, height: room.clientHeight }; position.x *= next.width / roomSize.width; position.y *= next.height / roomSize.height; roomSize = next; renderPlayer(); updateNearby(); });

  function start(nextVenue) {
    venueId = nextVenue; config = venueConfigs[venueId]; if (!config) return;
    room.className = `venue-room venue-${config.theme}`; counterLabel.textContent = config.counter; pickup.hidden = !config.pickup;
    zones.forEach((zone, index) => { const zoneConfig = config.zones[index]; zone.hidden = !zoneConfig; zone.textContent = zoneConfig?.label || ""; });
    selectedZone = null; selectedProduct = null; sizeChoice = "M"; milkChoice = "Regular milk"; closeOverlay(); requestAnimationFrame(placeAtEntrance);
  }
  requestAnimationFrame(movementLoop);
  return { start, closeOverlay };
}
