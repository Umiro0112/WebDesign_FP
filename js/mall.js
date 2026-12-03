import { mallProductById, mallStores, productsForMallStore } from "./mall-data.js";

const MOVE_SPEED = 235;
const MOVE_KEYS = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
const VECTORS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const payments = [{ id: "cash", icon: "¥", ja: "現金", en: "Cash" }, { id: "card", icon: "▰", ja: "カード", en: "Card" }, { id: "mobile", icon: "▣", ja: "スマホ決済", en: "Mobile Payment" }];

export function initializeMall(app, { inventory }) {
  const scene = app.querySelector('[data-scene="mall"]');
  const room = app.querySelector("[data-mall-room]");
  const player = app.querySelector("[data-mall-player]");
  const stores = [...app.querySelectorAll("[data-mall-store]")];
  const directory = app.querySelector("[data-mall-directory]");
  const directoryAction = app.querySelector("[data-mall-directory-action]");
  const route = app.querySelector("[data-mall-route]");
  const routeLabel = app.querySelector("[data-mall-route-label]");
  const overlay = app.querySelector("[data-mall-overlay]");
  const modalContent = app.querySelector("[data-mall-modal-content]");
  const toast = app.querySelector("[data-mall-toast]");
  const pressed = new Set();
  let position = { x: 0, y: 0 }, roomSize = { width: 0, height: 0 }, nearestStore = null, nearDirectory = false;
  let activeStore = null, selectedProduct = null, stage = "catalog", optionIndex = 0, selections = {}, giftWrap = false, bag = false, paying = false, lastTime = performance.now(), toastTimer;
  if (!scene) return { start() {}, closeOverlay() { return false; } };

  function line(ja, en) { return `<div class="conversation-line"><h2 class="dialogue-primary" lang="ja">${ja}</h2><p class="dialogue-translation" lang="en">${en}</p></div>`; }
  function isActive() { return !scene.hidden; }
  function canMove() { return isActive() && overlay.hidden && !inventory.isOpen(); }
  function renderPlayer() { player.style.setProperty("--mall-player-x", `${position.x}px`); player.style.setProperty("--mall-player-y", `${position.y}px`); }
  function distanceTo(element) { const x = Math.max(element.offsetLeft, Math.min(position.x, element.offsetLeft + element.offsetWidth)); const y = Math.max(element.offsetTop, Math.min(position.y, element.offsetTop + element.offsetHeight)); return Math.hypot(position.x - x, position.y - y); }
  function showToast(message) { clearTimeout(toastTimer); toast.textContent = message; toast.hidden = false; toastTimer = setTimeout(() => { toast.hidden = true; }, 1800); }
  function placeAtEntrance() { roomSize = { width: room.clientWidth, height: room.clientHeight }; position = { x: room.clientWidth / 2, y: room.clientHeight - 60 }; renderPlayer(); updateNearby(); }
  function isBlocked(next) {
    const halfX = 18, halfY = 25;
    if (next.x - halfX < 8 || next.x + halfX > room.clientWidth - 8 || next.y - halfY < 8 || next.y + halfY > room.clientHeight - 8) return true;
    return stores.some((element) => next.x + halfX > element.offsetLeft && next.x - halfX < element.offsetLeft + element.offsetWidth && next.y + halfY > element.offsetTop && next.y - halfY < element.offsetTop + element.offsetHeight);
  }
  function moveBy(dx, dy) {
    if (!canMove()) return;
    const nextX = { x: position.x + dx, y: position.y }, nextY = { x: position.x, y: position.y + dy };
    if (dx && !isBlocked(nextX)) position.x = nextX.x;
    if (dy) { nextY.x = position.x; if (!isBlocked(nextY)) position.y = nextY.y; }
    renderPlayer(); updateNearby();
  }
  function updateNearby() {
    nearestStore = null; let nearestDistance = Infinity;
    stores.forEach((store) => { const distance = distanceTo(store); if (distance < nearestDistance) { nearestDistance = distance; nearestStore = store; } });
    if (nearestDistance > 72) nearestStore = null;
    nearDirectory = distanceTo(directory) < 70;
    stores.forEach((store) => { store.querySelector("[data-mall-store-action]").hidden = store !== nearestStore; });
    directoryAction.hidden = !nearDirectory;
  }

  function openDirectory() {
    overlay.hidden = false; pressed.clear();
    modalContent.innerHTML = `<section class="mall-directory-panel">${line("どちらをお探しですか？", "Where would you like to go?")}<div class="mall-directory-map"><div class="mall-you-are-here">YOU<br>ARE<br>HERE</div>${Object.entries(mallStores).map(([id, store]) => `<button type="button" data-mall-destination="${id}" style="--store-accent:${store.accent}"><strong lang="ja">${store.ja}</strong><small>${store.en}</small><span>${store.floor}</span></button>`).join("")}</div></section>`;
  }
  function chooseDestination(id) {
    const store = mallStores[id]; if (!store) return;
    stores.forEach((element) => element.classList.toggle("is-destination", element.dataset.mallStore === id));
    route.hidden = false; route.dataset.destination = id; routeLabel.textContent = `${store.ja} · ${store.floor}`; overlay.hidden = true; showToast(`${store.ja} まで案内します`);
  }

  function productCard(product) { return `<article class="mall-selected-product"><span>${product.icon}</span><div><strong lang="ja">${product.ja}</strong><small>${product.en}</small></div><b>¥${product.price.toLocaleString("en-US")}</b></article>`; }
  function renderCatalog() {
    const store = mallStores[activeStore], products = productsForMallStore(activeStore);
    modalContent.innerHTML = `<section class="mall-shop"><header style="--store-accent:${store.accent}"><div><p class="eyebrow">${store.floor}</p><h2 lang="ja">${store.ja}</h2><span>${store.en}</span></div><p>いらっしゃいませ。<small>Welcome.</small></p></header><div class="mall-product-grid">${products.map((product) => `<button type="button" data-mall-product="${product.id}"><span>${product.icon}</span><strong lang="ja">${product.ja}</strong><small>${product.en}</small><b>¥${product.price.toLocaleString("en-US")}</b></button>`).join("")}</div></section>`;
  }
  function renderProduct() {
    modalContent.innerHTML = `<section class="mall-product-dialogue"><button class="text-button mall-back-to-products" type="button" data-mall-back>← 商品一覧 / Products</button><div class="mall-product-hero"><span>${selectedProduct.icon}</span><div><h2 lang="ja">${selectedProduct.ja}</h2><p>${selectedProduct.en}</p><strong>¥${selectedProduct.price.toLocaleString("en-US")}</strong></div></div><p lang="ja">${selectedProduct.description}</p><small>${selectedProduct.descriptionEn}</small><button class="primary-button" type="button" data-mall-start-selection>${activeStore === "fashion" ? "試着する" : "これにする"} <small>${activeStore === "fashion" ? "Try on" : "Choose"}</small></button></section>`;
  }
  function renderOption() {
    const option = selectedProduct.options[optionIndex];
    if (!option) { if (activeStore === "fashion") { stage = "fit"; renderTransaction(); } else if (activeStore === "gifts") { stage = "gift"; renderTransaction(); } else { stage = "bag"; renderTransaction(); } return; }
    modalContent.innerHTML = `<section class="venue-dialogue mall-dialogue">${line(`${option.name}をお選びください。`, `Please choose a ${option.en.toLowerCase()}.`)}${productCard(selectedProduct)}<div class="mall-option-grid">${option.values.map((value) => `<button type="button" data-mall-option="${value}">${value}</button>`).join("")}</div></section>`;
  }
  function total() { return selectedProduct.price + (giftWrap ? 300 : 0) + (bag ? 10 : 0); }
  function renderTransaction() {
    let body = "";
    if (stage === "fit") body = `${line("サイズはいかがですか？", "How does it fit?")}${productCard(selectedProduct)}<div class="checkout-actions"><button class="primary-button" type="button" data-mall-fit="good">ちょうどいい <small>It fits well</small></button><button class="secondary-button" type="button" data-mall-fit="again">別のサイズ <small>Another size</small></button></div>`;
    else if (stage === "gift") body = `${line("ギフト用ですか？", "Is this a gift?")}${productCard(selectedProduct)}<div class="checkout-actions"><button class="primary-button" type="button" data-mall-wrap="yes">はい、包んでください <small>Yes, gift wrap · ¥300</small></button><button class="secondary-button" type="button" data-mall-wrap="no">いいえ <small>No, thank you</small></button></div>`;
    else if (stage === "bag") body = `${line("袋はご利用ですか？", "Would you like a shopping bag?")}${productCard(selectedProduct)}<div class="checkout-actions"><button class="primary-button" type="button" data-mall-bag="yes">お願いします <small>Yes · ¥10</small></button><button class="secondary-button" type="button" data-mall-bag="no">結構です <small>No, thank you</small></button></div>`;
    else if (stage === "payment") body = `${line("お支払い方法はいかがなさいますか？", "How would you like to pay?")}<article class="mall-receipt">${productCard(selectedProduct)}${Object.entries(selections).map(([name, value]) => `<p><span>${name}</span><b>${value}</b></p>`).join("")}${giftWrap ? "<p><span>Gift wrap</span><b>¥300</b></p>" : ""}${bag ? "<p><span>Shopping bag</span><b>¥10</b></p>" : ""}<footer><span>合計 / Total</span><strong>¥${total().toLocaleString("en-US")}</strong></footer></article><div class="market-payment-options">${payments.map((method) => `<button type="button" data-mall-payment="${method.id}" ${paying ? "disabled" : ""}><span>${method.icon}</span><strong>${method.ja}</strong><small>${method.en}</small></button>`).join("")}</div>${paying ? '<div class="payment-pending">•••</div>' : ""}`;
    else if (stage === "full") body = `${line("バッグに空きがありません。", "There is not enough room in your backpack.")}<button class="secondary-button" type="button" data-mall-close-dialogue>閉じる <small>Close</small></button>`;
    else body = `${line("ありがとうございました。", "Thank you very much.")}<div class="mall-payment-success">✓</div><p class="mall-purchase-note">商品をバッグに入れました。<small>The item was added to your backpack.</small></p><button class="primary-button" type="button" data-mall-continue>買い物を続ける <small>Continue shopping</small></button>`;
    modalContent.innerHTML = `<section class="venue-dialogue mall-dialogue">${body}</section>`;
  }
  function openStore(id) { activeStore = id; selectedProduct = null; stage = "catalog"; overlay.hidden = false; pressed.clear(); renderCatalog(); }
  function selectProduct(id) { selectedProduct = mallProductById(id); stage = "product"; optionIndex = 0; selections = {}; giftWrap = false; bag = false; renderProduct(); }
  function beginSelection() { if (selectedProduct.options.length) { stage = "option"; renderOption(); } else if (activeStore === "gifts") { stage = "gift"; renderTransaction(); } else { stage = "bag"; renderTransaction(); } }
  function chooseOption(value) { const option = selectedProduct.options[optionIndex]; selections[option.name] = value; optionIndex += 1; renderOption(); }
  function proceedToBag() { stage = "bag"; renderTransaction(); }
  function beginPayment() { if (!inventory.canAdd([{ productId: selectedProduct.id, quantity: 1 }])) { stage = "full"; renderTransaction(); return; } stage = "payment"; renderTransaction(); }
  function pay() {
    if (paying || !selectedProduct) return; paying = true; renderTransaction(); const purchased = selectedProduct;
    setTimeout(() => { paying = false; if (!inventory.addPurchased([{ productId: purchased.id, quantity: 1 }])) { stage = "full"; } else { selectedProduct = purchased; stage = "complete"; } renderTransaction(); }, 900);
  }
  function closeOverlay() { if (overlay.hidden) return false; overlay.hidden = true; return true; }
  function interact() { if (!overlay.hidden) { closeOverlay(); return; } if (nearDirectory) openDirectory(); else if (nearestStore) openStore(nearestStore.dataset.mallStore); }
  function loop(time) { const elapsed = Math.min((time - lastTime) / 1000 || 0, .04); lastTime = time; if (canMove() && pressed.size) { const vector = [...pressed].reduce((sum, d) => ({ x: sum.x + VECTORS[d].x, y: sum.y + VECTORS[d].y }), { x: 0, y: 0 }); const length = Math.hypot(vector.x, vector.y) || 1; moveBy(vector.x / length * MOVE_SPEED * elapsed, vector.y / length * MOVE_SPEED * elapsed); } requestAnimationFrame(loop); }
  function beginMove(direction, immediate = false) { if (!VECTORS[direction] || !canMove()) return; if (immediate && !pressed.has(direction)) moveBy(VECTORS[direction].x * 11, VECTORS[direction].y * 11); pressed.add(direction); }
  function stopMove(direction) { pressed.delete(direction); }

  stores.forEach((store) => store.addEventListener("click", () => { if (store === nearestStore && canMove()) openStore(store.dataset.mallStore); }));
  directory.addEventListener("click", () => nearDirectory && openDirectory()); app.querySelector("[data-mall-close]").addEventListener("click", closeOverlay); overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(); });
  modalContent.addEventListener("click", (event) => {
    const destination = event.target.closest("[data-mall-destination]"), product = event.target.closest("[data-mall-product]"), option = event.target.closest("[data-mall-option]"), fit = event.target.closest("[data-mall-fit]"), wrap = event.target.closest("[data-mall-wrap]"), bagChoice = event.target.closest("[data-mall-bag]"), payment = event.target.closest("[data-mall-payment]");
    if (destination) chooseDestination(destination.dataset.mallDestination);
    else if (product) selectProduct(product.dataset.mallProduct);
    else if (event.target.closest("[data-mall-back]")) renderCatalog();
    else if (event.target.closest("[data-mall-start-selection]")) beginSelection();
    else if (option) chooseOption(option.dataset.mallOption);
    else if (fit) { if (fit.dataset.mallFit === "again") { optionIndex = 0; selections = {}; stage = "option"; renderOption(); } else proceedToBag(); }
    else if (wrap) { giftWrap = wrap.dataset.mallWrap === "yes"; proceedToBag(); }
    else if (bagChoice) { bag = bagChoice.dataset.mallBag === "yes"; beginPayment(); }
    else if (payment) pay();
    else if (event.target.closest("[data-mall-close-dialogue]")) closeOverlay();
    else if (event.target.closest("[data-mall-continue]")) { selectedProduct = null; stage = "catalog"; renderCatalog(); }
  });
  document.addEventListener("keydown", (event) => { if (!isActive() || app.dataset.inventoryOpen || event.target.matches("input, textarea, select")) return; const direction = MOVE_KEYS[event.key]; if (direction) { event.preventDefault(); beginMove(direction, true); return; } if ((event.key === "e" || event.key === "E") && !event.repeat) { event.preventDefault(); interact(); } });
  document.addEventListener("keyup", (event) => { const direction = MOVE_KEYS[event.key]; if (direction) stopMove(direction); });
  app.querySelectorAll("[data-mall-direction]").forEach((button) => { const direction = button.dataset.mallDirection; button.addEventListener("pointerdown", (event) => { event.preventDefault(); beginMove(direction, true); button.setPointerCapture?.(event.pointerId); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => button.addEventListener(name, () => stopMove(direction))); });
  window.addEventListener("blur", () => pressed.clear()); window.addEventListener("resize", () => { if (!roomSize.width) return; const next = { width: room.clientWidth, height: room.clientHeight }; position.x *= next.width / roomSize.width; position.y *= next.height / roomSize.height; roomSize = next; renderPlayer(); updateNearby(); });
  function start() { activeStore = null; selectedProduct = null; closeOverlay(); requestAnimationFrame(placeAtEntrance); }
  requestAnimationFrame(loop);
  return { start, closeOverlay };
}
