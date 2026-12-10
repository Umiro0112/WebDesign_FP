import {bindHoldCircle,setHoldIcon} from './hold-circle.js?v=mobile-70';
import {initializeInteriorTap} from './interior-tap.js?v=mobile-70';
import { sceneTime as performance, sceneTimeout as setTimeout, clearSceneTimeout as clearTimeout, sceneFrame as requestAnimationFrame } from "./scene-time.js?v=pause-18";
import { venueConfigs, venueProductById, productsForVenueZone } from "./venue-data.js?v=pause-18";
import { initializeBookstore } from "./bookstore.js?v=neighbors-88";
import { playerState } from "./player-state.js?v=comfort-76";
import {activeLanguage} from './locale-core.js?v=neighbors-88';

import { interiorSpawn } from "./interior-spawn.js?v=side-doors-8";

const MOVE_SPEED = 188;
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
  for (let index = zones.length; index < 6; index++) {
    const zone = document.createElement("button");
    zone.type = "button"; zone.className = "venue-zone"; zone.dataset.venueZone = index; zone.hidden = true;
    room.append(zone); zones.push(zone);
  }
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
  let pharmacyPurchase = null;
  let pendingPickup = null;
  let pickupReady = false;
  let overlayMode = null;
  let counterStage = "question";
  let sizeChoice = "M";
  let milkChoice = "Regular milk";
  let paymentProcessing = false;
  let previousMoveTime = performance.now();
  let toastTimer = null;
  let guiding = false;
  let visitToken = 0;
  let exitReminderActive = false;
  let cafeService = "here", cafeTemperature = "ホット", cafeCarried = null, cafeSeat = null, cafeEat = 0, cafeEating = false;
  let cafePendingService = "here";
  const cafeFurniture = document.createElement("div");
  cafeFurniture.className = "cafe-furniture"; cafeFurniture.hidden = true;
  cafeFurniture.innerHTML = [0, 1, 2].map((index) => `<div class="cafe-seat-group" data-cafe-seat="${index}" style="--seat-col:${index}"><div class="cafe-chair chair-top"></div><div class="cafe-dining-table"><div class="cafe-table-meal" hidden></div></div><div class="cafe-chair chair-bottom"></div><button type="button" class="table-action" data-cafe-seat-action="${index}" hidden><kbd>Space</kbd><span>座る</span></button></div>`).join("");
  room.append(cafeFurniture);
  const cafeSeats = [...cafeFurniture.querySelectorAll("[data-cafe-seat]")];
  const cafeEquipment = document.createElement("div"); cafeEquipment.className = "cafe-counter-equipment"; cafeEquipment.innerHTML = '<div class="cafe-register"><i></i></div><div class="cafe-espresso-machine"><i></i><i></i><b></b></div><strong>ご注文</strong>';
  counter.append(cafeEquipment); cafeEquipment.hidden = true;
  const pickupSign = document.createElement("strong"); pickupSign.className = "cafe-pickup-sign"; pickupSign.textContent = "お受け取り"; pickup.append(pickupSign);
  const exitBubble = document.createElement("div");
  exitBubble.className = "pharmacy-exit-bubble";
  exitBubble.hidden = true;
  exitBubble.setAttribute("role", "status");
  room.append(exitBubble);
  const bookstore = initializeBookstore({ content: modalContent, inventory, close: closeOverlay, showToast, renderGuide: renderShopGuide });

  function renderShopGuide() {
    modalContent.innerHTML = `<section class="venue-dialogue concierge-dialogue">${lineMarkup({ ja: "いらっしゃいませ。どのような本をお探しですか？", en: "" })}<div class="concierge-choices">${config.recommendations.map((choice) => `<button class="secondary-button" type="button" data-pharmacy-guide="${choice.productId}">${choice.label}</button>`).join("")}<button class="text-button" type="button" data-pharmacy-browse>自分で見てみたいです。</button></div></section>`;
  }

  if (!scene || !room || !player || !overlay || !modalContent) return { start() {}, closeOverlay() { return false; } };

  function lineMarkup(line) { return `<div class="conversation-line"><h2 class="dialogue-primary" lang="ja">${line.ja}</h2><p class="dialogue-translation" lang="en">${line.en}</p></div>`; }
  function bounds(element) { return { left: element.offsetLeft, top: element.offsetTop, right: element.offsetLeft + element.offsetWidth, bottom: element.offsetTop + element.offsetHeight }; }
  function activeZones() { return zones.filter((zone) => !zone.hidden); }
  function isActive() { return !scene.hidden; }
  function canMove() { return isActive() && !cafeSeat && !guiding && overlay.hidden && !inventory.isOpen(); }
  function renderPlayer() { player.style.setProperty("--venue-player-x", `${position.x}px`); player.style.setProperty("--venue-player-y", `${position.y}px`); }
  function placeAtEntrance() { roomSize = { width: room.clientWidth, height: room.clientHeight }; position = interiorSpawn(room); renderPlayer(); updateNearby(); }
  function showToast(message) { clearTimeout(toastTimer); toast.textContent = message; toast.hidden = false; toastTimer = setTimeout(() => { toast.hidden = true; }, 1_700); }

  function isBlocked(next) {
    const hx = playerBody.offsetWidth / 2 + 5, hy = playerBody.offsetHeight / 2 + 5;
    if (next.x - hx < 8 || next.x + hx > room.clientWidth - 8 || next.y - hy < 8 || next.y + hy > room.clientHeight - 8) return true;
    return [...activeZones(), counter, ...(pickup.hidden ? [] : [pickup]), ...(venueId === "cafe" ? cafeSeats : [])].some((element) => { const rect = bounds(element); return next.x + hx > rect.left && next.x - hx < rect.right && next.y + hy > rect.top && next.y - hy < rect.bottom; });
  }
  function moveBy(dx, dy) {
    if (!canMove()) return;
    const nx = { x: position.x + dx, y: position.y }, ny = { x: position.x, y: position.y + dy };
    if (dx && !isBlocked(nx)) position.x = nx.x;
    if (dy) { ny.x = position.x; if (!isBlocked(ny)) position.y = ny.y; }
    renderPlayer(); updateNearby();
  }

  function updateNearby() {
    cafeSeats.forEach((seat) => { const action = seat.querySelector("button"); action.hidden = venueId !== "cafe" || (cafeSeat ? cafeSeat !== seat : distanceToRect(bounds(seat), position) > 58); });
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
    if (venueId === "bookstore") { bookstore.renderShelf(zone); return; }
    const packageType = (item) => /スプレー/.test(item.ja) ? "spray" : /目薬|涙液/.test(item.ja) ? "drops" : /クリーム|かゆみ止め|虫さされの薬/.test(item.ja) ? "tube" : /飴|ティッシュ|マスク|シート/.test(item.ja) ? "pouch" : /整腸|鎮痛|鼻炎/.test(item.ja) ? "bottle" : "carton";
    const packageArt = (item) => `<span class="pharmacy-package pack-${packageType(item)}"><span class="pack-cap" aria-hidden="true"></span><span class="pack-nozzle" aria-hidden="true"></span><span class="pack-label"><b>${item.ja}</b><span class="pack-mark" aria-hidden="true"><i></i><i></i><i></i></span><span class="pack-description">${item.description}</span></span><span class="pack-seal" aria-hidden="true"></span></span>`;
    if (venueId === "pharmacy") {
      modalContent.innerHTML = `<section class="pharmacy-shelf-view"><h2>${zone.label}</h2><div class="pharmacy-shelf-rows">${products.map((item) => `<section><h3>${item.ja}</h3><div class="pharmacy-stock-row">${Array.from({ length: 4 }, () => `<button type="button" class="pharmacy-stock-item${selectedProduct?.id === item.id ? " is-selected" : ""}" data-venue-product="${item.id}" style="--pack-color:${item.color}">${packageArt(item)}<span class="pharmacy-price-tag">${item.ja}<b>¥${item.price}</b></span><span class="pharmacy-hover-description">${item.descriptionEn}</span></button>`).join("")}</div></section>`).join("")}</div>${selectedProduct ? `<footer><strong>${selectedProduct.ja}　¥${selectedProduct.price}</strong><button class="primary-button" type="button" data-venue-select>これにする</button></footer>` : ""}</section>`;
      return;
    }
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
    if (venueId === "bookstore") { bookstore.openCounter(); return; }
    if (venueId === "cafe") { renderCafeCounter(); return; }
    let body = "";
    if (venueId === "pharmacy" && counterStage === "complete") {
      modalContent.innerHTML = `<section class="venue-dialogue">${lineMarkup(commonSpeech.thanks)}<p>お支払いが完了しました。商品をバッグに入れました。</p><button class="primary-button" type="button" data-venue-not-yet>ありがとうございます。</button></section>`;
      return;
    }
    if (venueId === "pharmacy" && !selectedProduct) {
      modalContent.innerHTML = `<section class="venue-dialogue">${lineMarkup(config.greeting)}<div class="pharmacy-symptoms">${config.recommendations.map((choice) => `<button class="secondary-button" type="button" data-pharmacy-guide="${choice.productId}">${choice.label}</button>`).join("")}<button class="text-button" type="button" data-pharmacy-browse>自分で見てみたいです。</button></div></section>`;
      return;
    }
    if (venueId === "pharmacy" && counterStage === "question") {
      modalContent.innerHTML = `<section class="venue-dialogue">${lineMarkup({ ja: `「${selectedProduct.ja}」を一点ですね。${selectedProduct.price}円です。こちらでよろしいですか？`, en: "" })}${productCard()}<div class="checkout-actions"><button class="primary-button" type="button" data-venue-confirm>はい、お願いします。</button><button class="secondary-button" type="button" data-venue-review>もう少し見てみます。</button><button class="text-button" type="button" data-pharmacy-remove>購入をやめます。</button></div></section>`;
      return;
    }
    if (counterStage === "question" && !selectedProduct) {
      const recommendations = config.recommendations || productsForVenueZone(venueId, config.zones[0].id).slice(0, 3).map((item) => ({ label: item.ja, productId: item.id }));
      body = `${lineMarkup(config.greeting)}<div class="venue-recommendations">${recommendations.map((choice) => `<button type="button" data-venue-recommend="${choice.productId}">${choice.label}</button>`).join("")}</div>`;
    } else if (counterStage === "question") body = `${lineMarkup(config.confirm)}${productCard()}<div class="checkout-actions"><button class="primary-button" type="button" data-venue-confirm>はい</button><button class="secondary-button" type="button" data-venue-review>もう一度見る</button><button class="text-button" type="button" data-venue-not-yet>まだです</button></div>`;
    else if (counterStage === "size") body = `${lineMarkup({ ja: "サイズはいかがなさいますか？", en: "What size would you like?" })}<div class="venue-choice-grid">${["S", "M", "L"].map((value) => `<button type="button" data-venue-size="${value}">${value}</button>`).join("")}</div>`;
    else if (counterStage === "milk") body = `${lineMarkup({ ja: "ミルクをお選びください。", en: "" })}<div class="venue-choice-grid">${[["Regular milk", "牛乳"], ["Oat milk", "オーツミルク"], ["Soy milk", "豆乳"]].map(([value, label]) => `<button type="button" data-venue-milk="${value}">${label}</button>`).join("")}</div>`;
    else if (counterStage === "payment") body = paymentMarkup();
    else if (counterStage === "full") body = `${lineMarkup(commonSpeech.full)}<button class="secondary-button" type="button" data-venue-not-yet>閉じる <small>Close</small></button>`;
    else if (counterStage === "complete") body = `${lineMarkup(commonSpeech.thanks)}<div class="market-payment-success">✓</div>`;
    modalContent.innerHTML = `<section class="venue-dialogue">${body}</section>`;
  }

  function openZone(index) { selectedZone = index; selectedProduct = null; overlayMode = "zone"; overlay.hidden = false; pressedDirections.clear(); renderZone(); modalContent.parentElement.scrollTop = 0; }
  function openCounter() { if (paymentProcessing) return; if (venueId === "pharmacy") selectedProduct = pharmacyPurchase; overlayMode = "counter"; if (venueId !== "cafe" || !selectedProduct) counterStage = "question"; overlay.hidden = false; pressedDirections.clear(); renderCounter(); }
  function openPickup() { if (!pickupReady || !pendingPickup) return; overlayMode = "pickup"; overlay.hidden = false; modalContent.innerHTML = `<section class="venue-dialogue">${lineMarkup(config.ready)}${productCardFor(pendingPickup)}<button class="primary-button" type="button" data-venue-pickup-confirm>受け取る <small>Pick Up</small></button></section>`; }
  function productCardFor(item) { return `<article class="venue-selected-item"><span>${item.icon}</span><div><strong lang="ja">${item.ja}</strong><small>${item.en}</small></div></article>`; }
  function closeOverlay() { if (overlay.hidden) return false; if (paymentProcessing || (venueId === "bookstore" && bookstore.isPaying())) return true; overlay.hidden = true; overlayMode = null; return true; }
  function askPharmacyPurchase() {
    if (!selectedProduct || venueId !== "pharmacy") return;
    overlayMode = "purchase-confirm";
    modalContent.innerHTML = `<section class="venue-dialogue">${lineMarkup({ ja: "こちらの商品を購入しますか？", en: "" })}${productCard()}<div class="checkout-actions"><button class="primary-button" type="button" data-pharmacy-purchase><kbd>Space</kbd><span>購入する</span></button><button class="secondary-button" type="button" data-pharmacy-cancel>キャンセル</button></div><p>商品を選んだあと、レジでお会計をしてください。</p></section>`;
    modalContent.parentElement.scrollTop = 0;
  }
  function reservePharmacyPurchase() {
    if (overlayMode !== "purchase-confirm" || !selectedProduct) return;
    pharmacyPurchase = selectedProduct;
    closeOverlay();
    showToast(`「${pharmacyPurchase.ja}」を選びました。レジでお会計をお願いします。`);
  }

  function confirmSelection() {
    if (!selectedProduct) return;
    if (venueId === "cafe") { counterStage = "service"; renderCounter(); return; }
    if (venueId === "cafe" && selectedProduct.type === "drink") counterStage = "size"; else counterStage = "payment";
    renderCounter();
  }
  function beginPayment() {
    if (paymentProcessing || !selectedProduct || counterStage !== "payment") return;
    if (!inventory.canAdd([{ productId: selectedProduct.id, quantity: 1 }])) { counterStage = "full"; renderCounter(); return; }
    const cost = venueId === "cafe" ? cafeTotal() : selectedProduct.price;
    if (!playerState.afford(cost)) return;
    if (venueId === "cafe" && !playerState.spend(cost)) return;
    paymentProcessing = true; renderCounter();
    const purchased = selectedProduct;
    setTimeout(() => {
      paymentProcessing = false;
      if (venueId === "cafe") {
        playerState.reward("cafe:order", 20);
        cafePendingService = cafeService;
        pendingPickup = purchased; pickupReady = false; selectedProduct = null; closeOverlay(); staff.classList.add("is-busy"); showToast(config.waiting.ja);
        setTimeout(() => { pickupReady = true; readyItem.hidden = false; readyItem.textContent = pendingPickup.icon; staff.classList.remove("is-busy"); showToast(config.ready.ja); updateNearby(); }, 6_000);
      } else {
        if (!inventory.addPurchased([{ productId: purchased.id, quantity: 1 }])) { counterStage = "full"; renderCounter(); return; }
        playerState.reward(`${venueId}:checkout`, 20);
        if (venueId === "pharmacy") pharmacyPurchase = null;
        selectedProduct = null; counterStage = "complete"; renderCounter();
      }
    }, 900);
  }
  function collectPickup() {
    if (!pendingPickup || !inventory.addPurchased([{ productId: pendingPickup.id, quantity: 1 }], { alreadyPaid: true })) { modalContent.innerHTML = `<section class="venue-dialogue">${lineMarkup(commonSpeech.full)}</section>`; return; }
    if(venueId==="cafe"&&cafePendingService==="here")cafeCarried=pendingPickup;
    showToast(`受け取りました：${pendingPickup.ja}`); pendingPickup = null; pickupReady = false; readyItem.hidden = true; closeOverlay(); updateNearby();
  }

  function interact() { if (!overlay.hidden) { if (venueId === "bookstore" && overlayMode === "zone" && bookstore.isConfirm()) bookstore.reserve(); else if (venueId === "pharmacy" && overlayMode === "purchase-confirm") reservePharmacyPurchase(); else if (venueId === "pharmacy" && overlayMode === "zone" && selectedProduct) askPharmacyPurchase(); else closeOverlay(); return; } if (venueId === "cafe" && cafeSeat) { if (cafeCarried) cafeEating = true; else standFromCafeSeat(); return; } const seat = venueId === "cafe" && cafeSeats.find((item) => !item.querySelector("button").hidden); if (nearPickup && pickupReady) openPickup(); else if (nearCounter) openCounter(); else if (nearestZone) openZone(Number(nearestZone.dataset.venueZone)); else if (seat) sitAtCafe(seat); }
  function movementLoop(time) { const elapsed = Math.min((time - previousMoveTime) / 1000 || 0, .04); previousMoveTime = time; if (canMove() && pressedDirections.size) { const vector = [...pressedDirections].reduce((sum, d) => ({ x: sum.x + VECTORS[d].x, y: sum.y + VECTORS[d].y }), { x: 0, y: 0 }); const length = Math.hypot(vector.x, vector.y) || 1; moveBy(vector.x / length * MOVE_SPEED * elapsed, vector.y / length * MOVE_SPEED * elapsed); } requestAnimationFrame(movementLoop); }
  function beginMove(direction, immediate = false) { if (!VECTORS[direction] || !canMove()) return; if (immediate && !pressedDirections.has(direction)) moveBy(VECTORS[direction].x * 8.8, VECTORS[direction].y * 8.8); pressedDirections.add(direction); }
  function stopMove(direction) { pressedDirections.delete(direction); }

  function cafeTotal() {
    if (!selectedProduct) return 0;
    const sizeExtra = selectedProduct.type === "drink" ? ({ ショート: -4, トール: 0, グランデ: 5, ベンティ: 9 }[sizeChoice] || 0) : 0;
    const price = selectedProduct.price + sizeExtra;
    return activeLanguage()==='Japanese'&&cafeService === "takeaway" ? Math.round(price / 1.1 * 1.08) : price;
  }
  function renderCafeCounter() {
    const say = (ja) => lineMarkup({ ja, en: "" });
    const option = (key, value, label = value) => `<button class="secondary-button" type="button" data-cafe-${key}="${value}">${label}</button>`;
    const options = (items) => `<div class="concierge-choices">${items.join("")}</div>`;
    let body = "";
    if (pendingPickup || cafeCarried) body = say(pendingPickup ? pickupReady ? "商品ができあがりました。右側のお受け取り口へどうぞ。" : "ただいまお作りしております。右側のお受け取り口でお待ちください。" : "お席でごゆっくりお召し上がりください。") + '<button class="secondary-button" type="button" data-venue-not-yet>ありがとうございます。</button>';
    else if (counterStage === "question" && !selectedProduct) body = say("いらっしゃいませ。ご注文はお決まりですか？") + options(productsForVenueZone("cafe", "menu").map((item) => option("product", item.id, `${item.ja}をお願いします。`)));
    else if (counterStage === "question") body = say(`「${selectedProduct.ja}」ですね。店内でお召し上がりですか？`) + options([option("service", "here", "店内でお願いします。"), option("service", "takeaway", "持ち帰りでお願いします。")]);
    else if (counterStage === "service") body = say("店内でお召し上がりですか？") + options([option("service", "here", "店内でお願いします。"), option("service", "takeaway", "持ち帰りでお願いします。")]);
    else if (counterStage === "temperature") body = say("ラテはホットとアイス、どちらになさいますか？") + options([option("temperature", "ホット"), option("temperature", "アイス")]);
    else if (counterStage === "size") body = say("サイズはいかがなさいますか？") + options((activeLanguage()==='Japanese'?["ショート", "トール", "グランデ", "ベンティ"]:["ショート", "トール", "グランデ"]).map((value) => option("size", value)));
    else if (counterStage === "milk") body = say("ミルクの変更はございますか？") + options([option("milk", "牛乳", "そのままの牛乳でお願いします。"), option("milk", "豆乳", "豆乳に変更してください。"), option("milk", "オーツミルク", "オーツミルクに変更してください。")]);
    else if (counterStage === "confirm") body = say("ご注文を確認いたします。こちらでよろしいですか？") + `<article class="hotel-booking-summary"><p><strong>${selectedProduct.ja}</strong><span>${cafeService === "here" ? "店内" : "お持ち帰り"}</span></p>${selectedProduct.type === "drink" ? `<p>${cafeTemperature}・${sizeChoice}${selectedProduct.id === "cafe-latte" ? `・${milkChoice}` : ""}</p>` : ""}<p>合計（税込）<strong>¥${cafeTotal()}</strong></p></article>` + options([option("confirm", "yes", "はい、お願いします。"), option("restart", "yes", "注文を変更したいです。")]);
    else if (counterStage === "payment") body = say(`お会計は${cafeTotal()}円です。`) + paymentMarkup();
    else if (counterStage === "full") body = say("バッグに空きがありません。お持ち帰りの商品を入れる空きを作ってください。") + '<button class="secondary-button" type="button" data-venue-not-yet>閉じる</button>';
    modalContent.innerHTML = `<section class="venue-dialogue concierge-dialogue">${body}</section>`;
  }
  function sitAtCafe(seat) {
    if (cafeSeat || venueId !== "cafe" || !canMove()) return;
    if(cafeCarried&&!inventory.has(cafeCarried.id))cafeCarried=null;
    cafeSeat = seat; cafeEat = 0; cafeEating = false; pressedDirections.clear();
    position = { x: seat.offsetLeft + seat.offsetWidth / 2, y: seat.offsetTop + seat.offsetHeight - 20 };
    player.classList.add("cafe-is-seated"); renderPlayer(); updateNearby();
    const action = seat.querySelector("button"); action.hidden = false;
    action.querySelector(":scope > span:last-child").textContent = cafeCarried ? "長押しで食事" : "立つ";
    const meal = seat.querySelector(".cafe-table-meal"); meal.hidden = !cafeCarried;setHoldIcon(meal,cafeCarried?.icon||"");meal.dataset.holdEnabled=String(Boolean(cafeCarried));action.dataset.holdProxy=String(Boolean(cafeCarried));
  }
  function standFromCafeSeat() {
    if (!cafeSeat) return;
    position = { x: cafeSeat.offsetLeft + cafeSeat.offsetWidth + 28, y: cafeSeat.offsetTop + cafeSeat.offsetHeight / 2 };
    cafeSeat.querySelector(".cafe-table-meal").hidden = true;
    cafeSeat.querySelector("button").querySelector(":scope > span:last-child").textContent = "座る";
    cafeSeat = null; cafeEating = false; player.classList.remove("cafe-is-seated"); renderPlayer(); updateNearby();
  }
  let cafeLastFrame = performance.now();
  function cafeEatingLoop(now) {
    const delta = Math.min(.05, (now - cafeLastFrame) / 1000); cafeLastFrame = now;
    if(cafeCarried&&!inventory.has(cafeCarried.id)){cafeCarried=null;cafeEating=false;if(cafeSeat){cafeSeat.querySelector('.cafe-table-meal').hidden=true;cafeSeat.querySelector('button').dataset.holdProxy='false';cafeSeat.querySelector('button').querySelector(':scope > span:last-child').textContent='立つ';}}

    if (venueId === "cafe" && isActive() && cafeSeat && cafeCarried && cafeEating && overlay.hidden && !inventory.isOpen()) {
      cafeEat = Math.min(1, cafeEat + delta / 3);
      cafeSeat.querySelector(".cafe-table-meal").style.setProperty("--cafe-eat", `${cafeEat * 100}%`);
      if (cafeEat >= 1) { if(inventory.has(cafeCarried.id)&&playerState.consume(cafeCarried))inventory.take(cafeCarried.id); cafeCarried = null; cafeEating = false; setHoldIcon(cafeSeat.querySelector(".cafe-table-meal"),"✓");cafeSeat.querySelector(".cafe-table-meal").dataset.holdEnabled="false";cafeSeat.querySelector("button").dataset.holdProxy="false"; cafeSeat.querySelector("button").querySelector(":scope > span:last-child").textContent = "立つ"; showToast("ごちそうさまでした。"); }
    }
    requestAnimationFrame(cafeEatingLoop);
  }
  requestAnimationFrame(cafeEatingLoop);
  cafeSeats.forEach((seat) => {
    const action = seat.querySelector("button");
    action.addEventListener("click", () => { if (cafeSeat && !cafeCarried) standFromCafeSeat(); else if (!cafeSeat) sitAtCafe(seat); });
    bindHoldCircle(app,seat.querySelector('.cafe-table-meal'),{canStart:()=>cafeSeat===seat&&cafeCarried&&overlay.hidden&&!inventory.isOpen(),start:()=>{pressedDirections.clear();cafeEating=true;},stop:()=>{cafeEating=false;}});
  });

  zones.forEach((zone) => zone.addEventListener("click", () => { if (nearestZone === zone && canMove()) openZone(Number(zone.dataset.venueZone)); }));
  nearbyAction.addEventListener("click", () => nearestZone && openZone(Number(nearestZone.dataset.venueZone)));
  counterAction.addEventListener("click", openCounter); pickupAction.addEventListener("click", openPickup); closeButton.addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(); });
  modalContent.addEventListener("click", (event) => {
    if (venueId === "bookstore" && bookstore.handleClick(event, config.zones[selectedZone])) return;
    const cafeChoice = event.target.closest("[data-cafe-product], [data-cafe-service], [data-cafe-temperature], [data-cafe-size], [data-cafe-milk], [data-cafe-confirm], [data-cafe-restart]");
    if (venueId === "cafe" && cafeChoice && !paymentProcessing) {
      const data = cafeChoice.dataset;
      if (data.cafeProduct) { selectedProduct = venueProductById(data.cafeProduct); counterStage = "service"; sizeChoice = "トール"; milkChoice = "牛乳"; }
      else if (data.cafeService) { cafeService = data.cafeService; cafeTemperature = selectedProduct.id === "iced-coffee" ? "アイス" : "ホット"; counterStage = selectedProduct.id === "cafe-latte" ? "temperature" : selectedProduct.type === "drink" ? "size" : "confirm"; }
      else if (data.cafeTemperature) { cafeTemperature = data.cafeTemperature; counterStage = "size"; }
      else if (data.cafeSize) { sizeChoice = data.cafeSize; counterStage = selectedProduct.id === "cafe-latte" ? "milk" : "confirm"; }
      else if (data.cafeMilk) { milkChoice = data.cafeMilk; counterStage = "confirm"; }
      else if (data.cafeConfirm) counterStage = "payment";
      else { selectedProduct = null; counterStage = "question"; }
      renderCounter(); return;
    }
    if (event.target.closest("[data-pharmacy-remove]")) { pharmacyPurchase = null; selectedProduct = null; closeOverlay(); showToast("購入を取り消しました。"); return; }
    if (event.target.closest("[data-pharmacy-purchase]")) { reservePharmacyPurchase(); return; }
    if (event.target.closest("[data-pharmacy-cancel]")) { overlayMode = "zone"; renderZone(); return; }
    const guide = event.target.closest("[data-pharmacy-guide]");
    if (guide) { guideToShelf(guide.dataset.pharmacyGuide); return; }
    if (event.target.closest("[data-pharmacy-browse]")) { if (overlayMode === "guide") playerState.reward(`${venueId}:guide`, 10); closeOverlay(); returnStaff(); return; }
    const productButton = event.target.closest("[data-venue-product]"), recommend = event.target.closest("[data-venue-recommend]"), payment = event.target.closest("[data-venue-payment]");
    if (productButton) { selectedProduct = venueProductById(productButton.dataset.venueProduct); if (venueId === "cafe") { counterStage = "question"; sizeChoice = "トール"; milkChoice = "牛乳"; } if (venueId === "pharmacy") askPharmacyPurchase(); else renderZone(); }
    else if (event.target.closest("[data-venue-select]")) { if (venueId === "pharmacy") askPharmacyPurchase(); else { closeOverlay(); showToast(`選びました：${selectedProduct.ja}`); } }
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
  document.addEventListener("keyup", (event) => { const direction = MOVE_KEYS[event.key]; if (direction) stopMove(direction); if (event.code === "Space") cafeEating = false; });
  app.querySelectorAll("[data-venue-direction]").forEach((button) => { const direction = button.dataset.venueDirection; button.addEventListener("pointerdown", (event) => { event.preventDefault(); beginMove(direction, true); button.setPointerCapture?.(event.pointerId); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => button.addEventListener(name, () => stopMove(direction))); });
  window.addEventListener("blur", () => pressedDirections.clear());
  window.addEventListener("resize", () => { if (!roomSize.width) return; const next = { width: room.clientWidth, height: room.clientHeight }; position.x *= next.width / roomSize.width; position.y *= next.height / roomSize.height; roomSize = next; renderPlayer(); updateNearby(); });

  function start(nextVenue) {
    if (cafeSeat) standFromCafeSeat();
    exitBubble.hidden = true; exitReminderActive = false;
    visitToken += 1; guiding = false; returnStaff();
    venueId = nextVenue; config = venueConfigs[venueId]; if (!config) return;
    room.className = `venue-room venue-${config.theme}`; counterLabel.textContent = config.counter; pickup.hidden = !config.pickup;
    cafeFurniture.hidden = venueId !== "cafe"; cafeEquipment.hidden = venueId !== "cafe"; pickupSign.hidden = venueId !== "cafe";
    zones.forEach((zone, index) => { const zoneConfig = config.zones[index]; zone.hidden = !zoneConfig; zone.dataset.shelfLabel = zoneConfig?.label || ""; zone.setAttribute('aria-label',venueId==='cafe'?'メニュー':zoneConfig?.label||'');zone.textContent = ['bookstore','cafe'].includes(venueId) ? "" : zoneConfig?.label || ""; });
    selectedZone = null; selectedProduct = null; sizeChoice = "M"; milkChoice = "Regular milk"; closeOverlay(); requestAnimationFrame(() => {
      placeAtEntrance();
      if (["pharmacy", "bookstore"].includes(venueId)) {
        const token = visitToken; guiding = true;
        staff.style.left = `${Math.max(25, Math.min(room.clientWidth - 90, position.x - 80))}px`; staff.style.top = `${position.y - 30}px`;
        setTimeout(() => { if (token !== visitToken || !isActive()) { guiding = false; return; } guiding = false; openCounter(); }, 1000);
      }
    });
  }
  function returnStaff() { staff.style.removeProperty("left"); staff.style.removeProperty("top"); }
  function guideToShelf(productId) {
    const item = venueProductById(productId); if (!item || guiding) return;
    const index = config.zones.findIndex((zone) => zone.id === item.zone);
    closeOverlay(); guiding = true; pressedDirections.clear();
    const token = visitToken, target = zones[index], rect = bounds(target);
    const goal = { x: (rect.left + rect.right) / 2, y: rect.bottom + 32 };
    const start = { ...position }, began = performance.now();
    const laneY = venueId === "bookstore" ? room.clientHeight * .68 : room.clientHeight - 105;
    const points = [start, { x: start.x, y: laneY }, { x: 35, y: laneY }, { x: 35, y: goal.y }, goal];
    function animate(now) {
      if (token !== visitToken || !isActive()) { guiding = false; return; }
      const fraction = Math.min(1, (now - began) / 3500), segment = Math.min(3, Math.floor(fraction * 4)), t = Math.min(1, fraction * 4 - segment);
      position = { x: points[segment].x + (points[segment + 1].x - points[segment].x) * t, y: points[segment].y + (points[segment + 1].y - points[segment].y) * t };
      staff.style.left = `${position.x - 65}px`; staff.style.top = `${position.y - 30}px`; renderPlayer();
      if (fraction < 1) requestAnimationFrame(animate);
      else { guiding = false; updateNearby(); overlayMode = "guide"; overlay.hidden = false; modalContent.innerHTML = `<section class="venue-dialogue">${lineMarkup({ ja: `こちらが「${config.zones[index].label}」の売り場です。${venueId === "bookstore" ? "ごゆっくりご覧ください。" : "お薬は表示をご確認のうえ、お選びください。"}`, en: "" })}<button class="primary-button" type="button" data-pharmacy-browse>ありがとうございます。自分で見てみます。</button></section>`; }
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(movementLoop);
  function requestExit() {
    if (venueId === "bookstore" ? !bookstore.hasUnpaid() : venueId !== "pharmacy" || !pharmacyPurchase) return true;
    if (exitReminderActive || paymentProcessing) return false;
    exitReminderActive = true; guiding = true; pressedDirections.clear();
    const token = visitToken;
    staff.style.left = `${Math.max(25, position.x - 75)}px`;
    staff.style.top = `${Math.max(25, position.y - 35)}px`;
    exitBubble.style.left = `${Math.max(12, Math.min(room.clientWidth - 330, position.x - 160))}px`;
    exitBubble.style.top = `${Math.max(20, position.y - 145)}px`;
    setTimeout(() => {
      if (token !== visitToken || !isActive()) return;
      exitBubble.textContent = "お客様、まだお会計がお済みではありません。商品をお持ちのままお帰りにはなれません。レジでお支払いをお願いします。";
      exitBubble.hidden = false; guiding = false;
    }, 800);
    setTimeout(() => {
      if (token !== visitToken) return;
      exitBubble.hidden = true; exitReminderActive = false; guiding = false; returnStaff();
    }, 6000);
    return false;
  }
  initializeInteriorTap(app,{room,scene,getPosition:()=>position,setPosition:p=>{position=p;renderPlayer();updateNearby();},canMove,isBlocked,getObstacles:()=>[...activeZones(),counter,...(pickup.hidden?[]:[pickup]),...(venueId==="cafe"?cafeSeats:[])],getMargins:()=>({halfX:playerBody.offsetWidth/2+5,halfY:playerBody.offsetHeight/2+5}),speed:MOVE_SPEED,pressed:pressedDirections});
  return { start, closeOverlay, requestExit };
}
