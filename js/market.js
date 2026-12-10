import {marketGuide} from './market-guide.js?v=neighbors-88';
import {initializeInteriorTap} from './interior-tap.js?v=mobile-70';
import { sceneTime as performance, sceneTimeout as setTimeout, clearSceneTimeout as clearTimeout, sceneFrame as requestAnimationFrame } from "./scene-time.js?v=pause-18";
import {marketFor,marketProductById} from './market-regions.js?v=neighbors-88';
import { marketShelf, marketPackage } from "./market-shelf.js?v=neighbors-88";
import { playerState } from "./player-state.js?v=comfort-76";

import { interiorSpawn } from "./interior-spawn.js?v=side-doors-8";

const MOVE_SPEED = 188;
const MOVE_KEYS = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
const VECTORS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const LOCALES = { Japanese: "ja", Spanish: "es", French: "fr", German: "de", Chinese: "zh" };

const speech = {
  checkout: { Japanese: "いらっしゃいませ。お会計でよろしいですか？", Spanish: "Bienvenido. ¿Está listo para pagar?", French: "Bienvenue. Vous êtes prêt à payer ?", German: "Willkommen. Möchten Sie bezahlen?", Chinese: "欢迎光临。您准备结账了吗？", en: "Welcome. Are you ready to check out?" },
  empty: { Japanese: "商品をお持ちではないようです。", Spanish: "Parece que no lleva ningún producto.", French: "Il semble que vous n’ayez aucun article.", German: "Sie haben anscheinend keine Artikel.", Chinese: "您好像还没有拿商品。", en: "It looks like you don’t have any items." },
  payment: { Japanese: "お支払い方法はいかがなさいますか？", Spanish: "¿Cómo desea pagar?", French: "Comment souhaitez-vous payer ?", German: "Wie möchten Sie bezahlen?", Chinese: "您想用什么方式付款？", en: "How would you like to pay?" },
  full: { Japanese: "バッグに空きがありません。", Spanish: "No hay espacio en su mochila.", French: "Votre sac est plein.", German: "In Ihrem Rucksack ist kein Platz.", Chinese: "您的背包没有空间了。", en: "There is not enough room in your backpack." },
  thanks: { Japanese: "ありがとうございました。またお越しくださいませ。", Spanish: "Muchas gracias. Vuelva pronto.", French: "Merci beaucoup. À bientôt.", German: "Vielen Dank. Besuchen Sie uns bald wieder.", Chinese: "非常感谢，欢迎再次光临。", en: "Thank you very much. Please come again." },
};

const controlLabels = {
  checkout: { Japanese: "お会計", Spanish: "Pagar", French: "Payer", German: "Bezahlen", Chinese: "结账", en: "Check Out" },
  review: { Japanese: "商品を見る", Spanish: "Revisar", French: "Vérifier", German: "Prüfen", Chinese: "查看商品", en: "Review Items" },
  notYet: { Japanese: "まだです", Spanish: "Todavía no", French: "Pas encore", German: "Noch nicht", Chinese: "暂不结账", en: "Not Yet" },
};

const paymentMethods = [
  { id: "cash", icon: "¥", Japanese: "現金", Spanish: "Efectivo", French: "Espèces", German: "Bargeld", Chinese: "现金", en: "Cash" },
  { id: "card", icon: "▰", Japanese: "カード", Spanish: "Tarjeta", French: "Carte", German: "Karte", Chinese: "银行卡", en: "Card" },
  { id: "mobile", icon: "▣", Japanese: "スマホ決済", Spanish: "Pago móvil", French: "Paiement mobile", German: "Mobiles Bezahlen", Chinese: "手机支付", en: "Mobile Payment" },
];

function distanceToRect(rect, point) {
  const x = Math.max(rect.left, Math.min(point.x, rect.right));
  const y = Math.max(rect.top, Math.min(point.y, rect.bottom));
  return Math.hypot(point.x - x, point.y - y);
}

export function initializeMarket(app, { inventory, getLanguage }) {
  const scene = app.querySelector('[data-scene="market"]');
  const room = app.querySelector("[data-market-room]");
  const player = app.querySelector("[data-market-player]");
  const playerBody = player?.querySelector("span");
  const fixtures = [...app.querySelectorAll("[data-market-fixture]")];
  const counter = app.querySelector("[data-market-counter]");
  const counterAction = app.querySelector("[data-market-counter-action]");
  const nearbyAction = app.querySelector("[data-market-nearby-action]");
  const overlay = app.querySelector("[data-market-overlay]");
  const modalContent = app.querySelector("[data-market-modal-content]");
  const closeButton = app.querySelector("[data-market-close]");
  const toast = app.querySelector("[data-market-toast]");
  const pressedDirections = new Set();
  let position = { x: 0, y: 0 };
  let roomSize = { width: 0, height: 0 };
  let nearestFixture = null;
  let nearCounter = false;
  let selectedFixture = null;
  let selectedProduct = null;
  let selectedCartItem = null;
  let overlayMode = null;
  let checkoutStage = "question";
  let paymentProcessing = false;
  let cart = [];
  let previousMoveTime = performance.now();
  let toastTimer = null;
  let guiding = false, visitToken = 0, exitReminderActive = false;
  const staff = app.querySelector("[data-market-staff]");
  const exitBubble = document.createElement("div"); exitBubble.className = "pharmacy-exit-bubble"; exitBubble.hidden = true; exitBubble.setAttribute("role", "status"); room.append(exitBubble);

  if (!scene || !room || !player || !overlay || !modalContent) return { start() {}, closeOverlay() { return false; }, isOverlayOpen() { return false; } };

  const productById=id=>marketProductById(id,language());
  const productsForFixture=id=>marketFor(language()).products.filter(p=>p.fixture===id);
  function labelFixtures(){for(const fixture of fixtures){const data=marketFor(language()).fixtures.find(f=>f.id===fixture.dataset.marketFixture);fixture.querySelector('span').textContent=data.label;fixture.setAttribute('aria-label',data.label);}}
  function language() { return getLanguage?.() || "Japanese"; }
  function lineMarkup(line, id = "") {
    return `<div class="conversation-line"><h2${id ? ` id="${id}"` : ""} class="dialogue-primary" lang="${LOCALES[language()] || "ja"}">${line[language()] || line.Japanese}</h2><p class="dialogue-translation" lang="en">${line.en}</p></div>`;
  }
  function bilingualControl(label, attrs = "") {
    return `<button ${attrs}><span>${label[language()] || label.Japanese}</span><small>${label.en}</small></button>`;
  }
  function bounds(element) { return { left: element.offsetLeft, top: element.offsetTop, right: element.offsetLeft + element.offsetWidth, bottom: element.offsetTop + element.offsetHeight }; }
  function isActive() { return !scene.hidden; }
  function canMove() { return isActive() && !guiding && overlay.hidden && !inventory.isOpen(); }
  function renderPlayer() { player.style.setProperty("--market-player-x", `${position.x}px`); player.style.setProperty("--market-player-y", `${position.y}px`); }
  function placeAtEntrance() { roomSize = { width: room.clientWidth, height: room.clientHeight }; position = interiorSpawn(room); renderPlayer(); updateNearby(); }

  function isBlocked(next) {
    const halfWidth = playerBody.offsetWidth / 2 + 5;
    const halfHeight = playerBody.offsetHeight / 2 + 5;
    if (next.x - halfWidth < 8 || next.x + halfWidth > room.clientWidth - 8 || next.y - halfHeight < 8 || next.y + halfHeight > room.clientHeight - 8) return true;
    return [...fixtures, counter].some((element) => {
      const rect = bounds(element);
      return next.x + halfWidth > rect.left && next.x - halfWidth < rect.right && next.y + halfHeight > rect.top && next.y - halfHeight < rect.bottom;
    });
  }

  function moveBy(dx, dy) {
    if (!canMove()) return;
    const nextX = { x: position.x + dx, y: position.y };
    const nextY = { x: position.x, y: position.y + dy };
    if (dx && !isBlocked(nextX)) position.x = nextX.x;
    if (dy) { nextY.x = position.x; if (!isBlocked(nextY)) position.y = nextY.y; }
    renderPlayer();
    updateNearby();
  }

  function updateNearby() {
    nearestFixture = null;
    nearCounter = false;
    let closestDistance = Infinity;
    fixtures.forEach((fixture) => {
      const distance = distanceToRect(bounds(fixture), position);
      if (distance < closestDistance) { closestDistance = distance; nearestFixture = fixture; }
    });
    if (closestDistance > 62) nearestFixture = null;
    nearCounter = distanceToRect(bounds(counter), position) <= 70;
    nearbyAction.hidden = !nearestFixture;
    counterAction.hidden = !nearCounter;
    if (nearestFixture) {
      const rect = bounds(nearestFixture);
      nearbyAction.style.left = `${Math.min(room.clientWidth - 130, Math.max(130, rect.left + (rect.right - rect.left) / 2))}px`;
      nearbyAction.style.top = `${Math.max(65, rect.bottom + 10)}px`;
    }
  }

  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden = true; }, 1_500);
  }

  function cartCount() { return cart.reduce((sum, item) => sum + item.quantity, 0); }
  function cartTotal() { return cart.reduce((sum, item) => sum + productById(item.productId).price * item.quantity, 0); }
  function addSelectedProduct() {
    if (!selectedProduct || !["fixture", "purchase-confirm"].includes(overlayMode)) return;
    if (cartCount() >= 10) { showToast("買い物かごには10点まで入れられます。"); return; }
    const stack = cart.find((item) => item.productId === selectedProduct.id);
    if (stack) stack.quantity += 1; else cart.push({ productId: selectedProduct.id, quantity: 1 });
    showToast(`「${selectedProduct.ja}」をかごに入れました。レジでお会計をお願いします。`);
    closeOverlay();
  }

  function renderFixtureView() {
    const fixture = marketFor(language()).fixtures.find((item) => item.id === selectedFixture);
    const products = productsForFixture(selectedFixture);
    modalContent.innerHTML = marketShelf(fixture, products, cartCount());
  }

  function cartMarkup() {
    return `<section class="checkout-cart"><header><h2>買い物かご</h2><strong>${cartCount()}/10</strong></header><div class="checkout-items">${cart.length ? cart.map((entry) => { const product = productById(entry.productId); return `<button class="checkout-item${selectedCartItem === product.id ? " is-selected" : ""}" type="button" data-cart-item="${product.id}"><span class="item-icon" aria-hidden="true">${product.icon}</span><span><strong lang="ja">${product.ja}</strong></span><b>×${entry.quantity}</b><em>¥${product.price * entry.quantity}</em></button>`; }).join("") : '<div class="cart-empty" aria-hidden="true">—</div>'}</div><footer><button class="delete-cart-item" type="button" data-cart-delete ${selectedCartItem ? "" : "disabled"}>削除</button><strong>合計 ¥${cartTotal().toLocaleString("en-US")}</strong></footer></section>`;
  }

  function renderCheckout() {
    let dialogue = "";
    if (checkoutStage === "complete") dialogue = `${lineMarkup(speech.thanks)}<div class="market-payment-success" aria-hidden="true">✓</div>`;
    else if (checkoutStage === "payment") dialogue = `${lineMarkup(speech.payment)}<div class="market-payment-options">${paymentMethods.map((method) => `<button type="button" data-market-payment="${method.id}" ${paymentProcessing ? "disabled" : ""}><span>${method.icon}</span><strong>${method[language()] || method.Japanese}</strong><small>${method.en}</small></button>`).join("")}</div>${paymentProcessing ? '<div class="payment-pending" aria-label="Processing">•••</div>' : ""}`;
    else if (checkoutStage === "full") dialogue = `${lineMarkup(speech.full)}<button class="secondary-button" type="button" data-market-not-yet>閉じる <small>Close</small></button>`;
    else if (!cart.length) dialogue = `${lineMarkup(speech.empty)}<button class="secondary-button" type="button" data-market-not-yet>閉じる <small>Close</small></button>`;
    else dialogue = `${lineMarkup(speech.checkout)}<div class="checkout-actions">${bilingualControl(controlLabels.checkout, 'class="primary-button" type="button" data-market-checkout')} ${bilingualControl(controlLabels.review, 'class="secondary-button" type="button" data-market-review')} ${bilingualControl(controlLabels.notYet, 'class="text-button" type="button" data-market-not-yet')}</div>`;
    modalContent.innerHTML = `<div class="market-checkout-layout">${cartMarkup()}<section class="market-checkout-dialogue">${dialogue}</section></div>`;
  }

  function openFixture(fixtureId) {
    selectedFixture = fixtureId;
    selectedProduct = null;
    overlayMode = "fixture";
    overlay.hidden = false;
    pressedDirections.clear();
    inventory.close();
    renderFixtureView();
  }

  function openCheckout() {
    if (paymentProcessing) return;
    overlayMode = "checkout";
    checkoutStage = "question";
    selectedCartItem = null;
    overlay.hidden = false;
    pressedDirections.clear();
    inventory.close();
    renderCheckout();
  }

  function closeOverlay() {
    if (overlay.hidden) return false;
    if (paymentProcessing) return true;
    overlay.hidden = true;
    overlayMode = null;
    selectedFixture = null;
    selectedProduct = null;
    selectedCartItem = null;
    return true;
  }

  function beginPayment(methodId) {
    if (checkoutStage !== "payment" || paymentProcessing) return;
    if (!playerState.afford(cartTotal())) return;
    if (!inventory.canAdd(cart)) { checkoutStage = "full"; renderCheckout(); return; }
    paymentProcessing = true;
    renderCheckout();
    setTimeout(() => {
      if (!inventory.addPurchased(cart)) { paymentProcessing = false; checkoutStage = "full"; renderCheckout(); return; }
      cart = [];
      playerState.reward("market:checkout", 20);
      paymentProcessing = false;
      checkoutStage = "complete";
      renderCheckout();
      showToast("お支払いが完了しました。商品をバッグに入れました。");
    }, 950);
  }

  function interact() {
    if (!overlay.hidden) { if (overlayMode === "purchase-confirm") addSelectedProduct(); else closeOverlay(); return; }
    if (nearCounter) { if (cart.length) openCheckout(); else openConsultation(); }
    else if (nearestFixture) openFixture(nearestFixture.dataset.marketFixture);
  }

  function movementLoop(time) {
    const elapsed = Math.min((time - previousMoveTime) / 1000 || 0, .04);
    previousMoveTime = time;
    if (canMove() && pressedDirections.size) {
      const vector = [...pressedDirections].reduce((sum, direction) => ({ x: sum.x + VECTORS[direction].x, y: sum.y + VECTORS[direction].y }), { x: 0, y: 0 });
      const length = Math.hypot(vector.x, vector.y) || 1;
      moveBy((vector.x / length) * MOVE_SPEED * elapsed, (vector.y / length) * MOVE_SPEED * elapsed);
    }
    requestAnimationFrame(movementLoop);
  }
  function beginMove(direction, immediate = false) { if (!VECTORS[direction] || !canMove()) return; if (immediate && !pressedDirections.has(direction)) moveBy(VECTORS[direction].x * 8.8, VECTORS[direction].y * 8.8); pressedDirections.add(direction); }
  function stopMove(direction) { pressedDirections.delete(direction); }

  fixtures.forEach((fixture) => fixture.addEventListener("click", () => { if (canMove() && nearestFixture === fixture) openFixture(fixture.dataset.marketFixture); }));
  counterAction.addEventListener("click", () => cart.length ? openCheckout() : openConsultation());
  nearbyAction.addEventListener("click", () => nearestFixture && openFixture(nearestFixture.dataset.marketFixture));
  closeButton.addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(); });
  modalContent.addEventListener("click", (event) => {
    const guide = event.target.closest("[data-market-guide]");
    if (guide) { guideToFixture(guide.dataset.marketGuide); return; }
    if (event.target.closest("[data-market-browse]")) { if (overlayMode === "guide") playerState.reward("market:guide", 10); closeOverlay(); returnStaff(); return; }
    if (event.target.closest("[data-market-cancel-purchase]")) { overlayMode = "fixture"; selectedProduct = null; renderFixtureView(); return; }
    if (paymentProcessing) return;
    const productButton = event.target.closest("[data-market-product]");
    const cartItem = event.target.closest("[data-cart-item]");
    const payment = event.target.closest("[data-market-payment]");
    if (productButton) { selectedProduct = productById(productButton.dataset.marketProduct); overlayMode = "purchase-confirm"; modalContent.innerHTML = `<section class="venue-dialogue concierge-dialogue">${lineMarkup({ Japanese: "こちらの商品をかごに入れますか？", en: "" })}<article class="grocery-selected" style="--pack-color:#9eb39c">${marketPackage(selectedProduct)}<div><strong>${selectedProduct.ja}</strong><p>¥${selectedProduct.price}</p></div></article><button class="primary-button" type="button" data-market-take><kbd>Space</kbd><span>購入する</span></button><button class="secondary-button" type="button" data-market-cancel-purchase>キャンセル</button><p>お会計はレジでお願いします。</p></section>`; modalContent.parentElement.scrollTop = 0; }
    else if (event.target.closest("[data-market-take]")) addSelectedProduct();
    else if (cartItem) { selectedCartItem = cartItem.dataset.cartItem; renderCheckout(); }
    else if (event.target.closest("[data-cart-delete]") && selectedCartItem) { cart = cart.filter((entry) => entry.productId !== selectedCartItem); selectedCartItem = null; if (!cart.length) checkoutStage = "question"; renderCheckout(); }
    else if (event.target.closest("[data-market-checkout]")) { if (inventory.canAdd(cart)) checkoutStage = "payment"; else checkoutStage = "full"; renderCheckout(); }
    else if (event.target.closest("[data-market-review]")) { selectedCartItem = cart[0]?.productId || null; renderCheckout(); }
    else if (event.target.closest("[data-market-not-yet]")) closeOverlay();
    else if (payment) beginPayment(payment.dataset.marketPayment);
  });

  document.addEventListener("keydown", (event) => {
    if (!isActive() || event.target.matches("input, textarea, select")) return;
    const direction = MOVE_KEYS[event.key];
    if (direction) { if (canMove()) { event.preventDefault(); beginMove(direction, true); } return; }
    if (event.code === "Space") { event.preventDefault(); if (!event.repeat) interact(); }
  });
  document.addEventListener("keyup", (event) => { const direction = MOVE_KEYS[event.key]; if (direction) stopMove(direction); });
  app.querySelectorAll("[data-market-direction]").forEach((button) => {
    const direction = button.dataset.marketDirection;
    button.addEventListener("pointerdown", (event) => { event.preventDefault(); beginMove(direction, true); button.setPointerCapture?.(event.pointerId); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => button.addEventListener(name, () => stopMove(direction)));
  });
  window.addEventListener("blur", () => pressedDirections.clear());
  window.addEventListener("resize", () => {
    if (!roomSize.width) return;
    const next = { width: room.clientWidth, height: room.clientHeight };
    position.x *= next.width / roomSize.width; position.y *= next.height / roomSize.height; roomSize = next; renderPlayer(); updateNearby();
  });

  function start() {
    labelFixtures();
    visitToken += 1; const token = visitToken; guiding = false; exitReminderActive = false; exitBubble.hidden = true; returnStaff();
    requestAnimationFrame(() => { placeAtEntrance(); guiding = true; staff.style.left = `${position.x + 70}px`; staff.style.right = "auto"; staff.style.top = `${position.y - 30}px`; setTimeout(() => { guiding = false; if (token === visitToken && isActive()) openConsultation(); }, 850); });
  }
  requestAnimationFrame(movementLoop);
  function returnStaff() { staff.style.removeProperty("left"); staff.style.removeProperty("right"); staff.style.removeProperty("top"); }
  function openConsultation() {
    overlayMode = "consultation"; overlay.hidden = false; pressedDirections.clear();
    const copy=marketGuide(app.dataset.learningLanguage);
    modalContent.innerHTML = `<section class="venue-dialogue concierge-dialogue" data-locale-ignore><h2 class="dialogue-primary">${copy.hello}</h2><div class="concierge-choices">${marketFor(language()).fixtures.map((fixture,index) => `<button class="secondary-button" type="button" data-market-guide="${fixture.id}">${copy.requests[index]}</button>`).join("")}<button class="text-button" type="button" data-market-browse>${copy.browse}</button></div></section>`;
  }
  function guideToFixture(id) {
    if (guiding) return;
    closeOverlay(); guiding = true; pressedDirections.clear(); const token = visitToken;
    const fixture = fixtures.find((item) => item.dataset.marketFixture === id), rect = bounds(fixture);
    const goal = { x: (rect.left + rect.right) / 2, y: rect.bottom + 32 };
    const points = [{ ...position }, { x: 35, y: position.y }, { x: 35, y: goal.y }, goal]; const began = performance.now();
    function tick(now) {
      if (token !== visitToken || !isActive()) { guiding = false; return; }
      const fraction = Math.min(1, (now - began) / 3000), segment = Math.min(2, Math.floor(fraction * 3)), t = fraction * 3 - segment;
      position = { x: points[segment].x + (points[segment + 1].x - points[segment].x) * t, y: points[segment].y + (points[segment + 1].y - points[segment].y) * t }; renderPlayer(); staff.style.left = `${Math.max(20, position.x - 60)}px`; staff.style.right = "auto"; staff.style.top = `${position.y - 30}px`;
      if (fraction < 1) requestAnimationFrame(tick); else { guiding = false; updateNearby(); overlayMode = "guide"; overlay.hidden = false; modalContent.innerHTML = `<section class="venue-dialogue concierge-dialogue" data-locale-ignore><h2 class="dialogue-primary">${marketGuide(app.dataset.learningLanguage,id).arrival}</h2><button class="primary-button" type="button" data-market-browse>${marketGuide(app.dataset.learningLanguage).thanks}</button></section>`; }
    }
    requestAnimationFrame(tick);
  }
  function requestExit() {
    if (!cart.length) return true;
    if (exitReminderActive || guiding || paymentProcessing) return false;
    exitReminderActive = true; guiding = true; pressedDirections.clear(); const token = visitToken;
    staff.style.left = `${Math.min(room.clientWidth - 80, position.x + 65)}px`; staff.style.right = "auto"; staff.style.top = `${position.y - 30}px`;
    exitBubble.style.left = `${Math.max(12, Math.min(room.clientWidth - 330, position.x))}px`; exitBubble.style.top = `${Math.max(25, position.y - 160)}px`;
    setTimeout(() => { if (token !== visitToken || !isActive()) return; guiding = false; exitBubble.textContent = "お客様、まだお会計がお済みではありません。商品をお持ちのままお帰りにはなれません。レジでお支払いをお願いします。"; exitBubble.hidden = false; }, 800);
    setTimeout(() => { if (token !== visitToken) return; exitBubble.hidden = true; exitReminderActive = false; guiding = false; returnStaff(); }, 6000);
    return false;
  }
  initializeInteriorTap(app,{room,scene,getPosition:()=>position,setPosition:p=>{position=p;renderPlayer();updateNearby();},canMove,isBlocked,getObstacles:()=>[...fixtures,counter],getMargins:()=>({halfX:playerBody.offsetWidth/2+5,halfY:playerBody.offsetHeight/2+5}),speed:MOVE_SPEED,pressed:pressedDirections});
  return { start, closeOverlay, requestExit, isOverlayOpen: () => !overlay.hidden };
}
