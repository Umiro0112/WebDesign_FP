import {nearestFreePosition} from './safe-position.js?v=unstuck-74';
import {bindHoldCircle} from './hold-circle.js?v=mobile-70';
import {initializeInteriorTap} from './interior-tap.js?v=mobile-70';
import { sceneTime as performance, sceneTimeout as setTimeout, sceneFrame as requestAnimationFrame } from "./scene-time.js?v=pause-18";
import {restaurantFor,regionalDishArt} from "./restaurant-regions.js?v=neighbors-88";
import { playerState, stateLabels } from "./player-state.js?v=comfort-76";
import {activeLanguage} from './locale-core.js?v=neighbors-88';
import {localizedOrderAliases} from './locale-answers.js?v=neighbors-88';
import {initializeRestaurantGuest} from './restaurant-guest.js?v=neighbors-88';

const ORDER_DELAY = 10_000;
const DELIVERY_DELAY = 15_000;
const MOVE_SPEED = 188;
const EATING_RATE = 28;
const EATING_DECAY = 7;

const MOVE_KEYS = {
  ArrowUp: "up", w: "up", W: "up",
  ArrowDown: "down", s: "down", S: "down",
  ArrowLeft: "left", a: "left", A: "left",
  ArrowRight: "right", d: "right", D: "right",
};

const VECTORS = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
  left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
};

const lines = {
  orderQuestion: { ja: "ご注文はお決まりですか？", en: "Are you ready to order?" },
  orderQuestionAgain: { ja: "もうお決まりですか？", en: "Have you decided now?" },
  accepted: { ja: "かしこまりました。", en: "Certainly." },
  unavailable: { ja: "申し訳ございませんが、こちらはご用意しておりません。", en: "Sorry, we don’t have that." },
  served: { ja: "お待たせしました。", en: "Thank you for waiting. Here is your order." },
  payment: { ja: "お支払い方法はいかがなさいますか？", en: "How would you like to pay?" },
  goodbye: { ja: "ありがとうございました。またお越しくださいませ。", en: "Thank you very much. Please come again." },
};

const paymentMethods = [
  { id: "cash", icon: "¥", ja: "現金", en: "Cash" },
  { id: "card", icon: "▰", ja: "カード", en: "Card" },
  { id: "mobile", icon: "▣", ja: "スマホ決済", en: "Mobile Payment" },
];

function normalize(value) {
  return value
    .normalize("NFKD").replace(/\p{M}/gu,'')
    .toLocaleLowerCase()
    .replace(/[ァ-ヶ]/g, (character) => String.fromCharCode(character.charCodeAt(0) - 0x60))
    .replace(/[^\p{L}\p{N}]/gu, "");
}

function levenshtein(first, second) {
  const matrix = Array.from({ length: second.length + 1 }, (_, row) => {
    const values = Array(first.length + 1).fill(0);
    values[0] = row;
    return values;
  });
  for (let column = 0; column <= first.length; column += 1) matrix[0][column] = column;
  for (let row = 1; row <= second.length; row += 1) {
    for (let column = 1; column <= first.length; column += 1) {
      const substitution = first[column - 1] === second[row - 1] ? 0 : 1;
      matrix[row][column] = Math.min(
        matrix[row - 1][column] + 1,
        matrix[row][column - 1] + 1,
        matrix[row - 1][column - 1] + substitution,
      );
    }
  }
  return matrix[second.length][first.length];
}

export function findMenuItem(value,language=activeLanguage()) {
  const query = normalize(value);
  if (!query) return null;
  const candidates = restaurantFor(language).items.flatMap((item) =>
    (item.regional ? [item.ja,item.en,...item.aliases] : localizedOrderAliases(item,language)).map((name) => ({ item, value: normalize(name) })),
  );
  const exact = candidates.find(({value:candidate})=>candidate===query)||candidates.filter(({value:candidate})=>candidate.length >= (language==='Chinese'?2:3)&&query.includes(candidate)).sort((a,b)=>b.value.length-a.value.length)[0];
  if (exact) return exact.item;

  let closest = null;
  let closestDistance = Infinity;
  candidates.forEach((candidate) => {
    const distance = levenshtein(query, candidate.value);
    if (distance < closestDistance) {
      closest = candidate;
      closestDistance = distance;
    }
  });
  if (!closest) return null;
  const maximumLength = Math.max(query.length, closest.value.length);
  const allowance = maximumLength <= 6 ? 1 : maximumLength <= 12 ? 2 : 3;
  return closestDistance <= allowance ? closest.item : null;
}

function distanceToRect(rect, point) {
  const nearestX = Math.max(rect.left, Math.min(point.x, rect.right));
  const nearestY = Math.max(rect.top, Math.min(point.y, rect.bottom));
  return Math.hypot(point.x - nearestX, point.y - nearestY);
}

export function initializeRestaurant(app) {
  const scene = app.querySelector('[data-scene="restaurant"]');
  const room = app.querySelector(".restaurant-room");
  const player = app.querySelector("[data-restaurant-player]");
  const playerBody = player?.querySelector("span");
  const tables = [...app.querySelectorAll("[data-restaurant-table]")];
  const tableActions = [...app.querySelectorAll("[data-table-action]")];
  const counter = app.querySelector(".restaurant-counter");
  const cashier = app.querySelector("[data-restaurant-cashier]");
  const cashierAction = app.querySelector("[data-cashier-action]");
  const staff = app.querySelector("[data-restaurant-staff]");
  const staffTray = app.querySelector("[data-staff-tray]");
  const staffBubble = app.querySelector("[data-staff-bubble]");
  const mealDisplay = app.querySelector("[data-meal-display]");
  const foodAction = app.querySelector("[data-food-action]");
  const overlay = app.querySelector("[data-restaurant-overlay]");
  const modalContent = app.querySelector("[data-restaurant-modal-content]");
  const closeButton = app.querySelector("[data-restaurant-close]");
  const hud = app.querySelector(".restaurant-hud");
  const title = app.querySelector("[data-restaurant-title]");
  const status = app.querySelector("[data-restaurant-status]");

  let started = false;
  let stage = "exploring";
  let menuLanguage = "ja";
  let overlayMode = null;
  let selectedTable = null;
  let nearestTable = null;
  let nearbyCashier = false;
  let orderedItem = null;
  let position = { x: 0, y: 0 };
  let roomSize = { width: 0, height: 0 };
  let orderPromptTriggered = false;
  let orderPromptRound = 0;
  let deliveryTriggered = false;
  let paymentProcessing = false;
  let exitReminderActive = false;
  let eatingAmount = 0;
  let eatingActive = false;
  let eatingFrame = null;
  let previousEatingTime = 0;
  let previousMoveTime = performance.now();
  const pressedDirections = new Set();

  if (!scene || !room || !player || !playerBody || !overlay || !modalContent || !staff || !cashier) {
    return { start() {}, closeOverlay() { return false; } };
  }
  const guest=initializeRestaurantGuest(app,{room,scene,getPosition:()=>position,canChat:()=>overlay.hidden&&!app.dataset.inventoryOpen&&app.dataset.gamePaused!=='true'&&['exploring','checkout-walk','complete'].includes(stage),onClose:()=>pressedDirections.clear()});

  function bilingualLine(value, { id = "", compact = false } = {}) {
    const primaryTag = compact ? "span" : "h2";
    const idAttribute = id ? ` id="${id}"` : "";
    return `<div class="conversation-line${compact ? " is-compact" : ""}"><${primaryTag}${idAttribute} class="dialogue-primary" lang="ja">${value.ja}</${primaryTag}><p class="dialogue-translation" lang="en">${value.en}</p></div>`;
  }

  function isActive() {
    return !scene.hidden;
  }

  function canMove() {
    return isActive() && overlay.hidden && !guest.isOpen() && !app.dataset.inventoryOpen && ["exploring", "checkout-walk", "complete"].includes(stage);
  }

  function elementBounds(element) {
    return {
      left: element.offsetLeft,
      top: element.offsetTop,
      width: element.offsetWidth,
      height: element.offsetHeight,
      right: element.offsetLeft + element.offsetWidth,
      bottom: element.offsetTop + element.offsetHeight,
    };
  }

  function renderPlayer() {
    player.style.setProperty("--restaurant-player-x", `${position.x}px`);
    player.style.setProperty("--restaurant-player-y", `${position.y}px`);
  }

  function placeAtEntrance() {
    roomSize = { width: room.clientWidth, height: room.clientHeight };
    position = { x: roomSize.width - 72, y: roomSize.height / 2 };
    renderPlayer();
    updateNearbyAction();
  }

  function isBlocked(nextPosition) {
    const halfWidth = playerBody.offsetWidth / 2 + 5;
    const halfHeight = playerBody.offsetHeight / 2 + 5;
    if (
      nextPosition.x - halfWidth < 8 || nextPosition.x + halfWidth > room.clientWidth - 8 ||
      nextPosition.y - halfHeight < 8 || nextPosition.y + halfHeight > room.clientHeight - 8
    ) return true;

    const obstacles = [counter, cashier, ...tables,guest.npc];
    return obstacles.some((obstacle) => {
      const rect = elementBounds(obstacle);
      if (obstacle === guest.npc) return Math.hypot(nextPosition.x - obstacle.offsetLeft, nextPosition.y - obstacle.offsetTop) < obstacle.offsetWidth / 2 + Math.max(halfWidth, halfHeight);
      if (obstacle.matches(".restaurant-stool")) {
        const radius = rect.width / 2 + Math.max(halfWidth, halfHeight) + 4;
        return Math.hypot(nextPosition.x - (rect.left + rect.width / 2), nextPosition.y - (rect.top + rect.height / 2)) < radius;
      }
      return (
        nextPosition.x + halfWidth > rect.left && nextPosition.x - halfWidth < rect.right &&
        nextPosition.y + halfHeight > rect.top && nextPosition.y - halfHeight < rect.bottom
      );
    });
  }

  function recoverFreePosition(){
    if(!canMove()||app.dataset.gamePaused==='true'||!room.clientWidth)return;
    guest.update();
    const safe=nearestFreePosition(position,{blocked:isBlocked,width:room.clientWidth,height:room.clientHeight});
    if(safe&&(safe.x!==position.x||safe.y!==position.y)){position=safe;renderPlayer();}
  }

  function moveBy(deltaX, deltaY) {
    if (!canMove()) return;
    recoverFreePosition();
    const nextX = { x: position.x + deltaX, y: position.y };
    const nextY = { x: position.x, y: position.y + deltaY };
    if (deltaX && !isBlocked(nextX)) position.x = nextX.x;
    if (deltaY) {
      nextY.x = position.x;
      if (!isBlocked(nextY)) position.y = nextY.y;
    }
    renderPlayer();
    updateNearbyAction();
  }

  function setTableAction(table, label, visible) {
    const action = table.querySelector("[data-table-action]");
    action.hidden = !visible;
    action.querySelector(":scope > span:last-child").textContent = label;
  }

  function updateNearbyAction() {
    guest.update();
    tables.forEach((table) => setTableAction(table, "座る", false));
    cashierAction.hidden = true;
    nearestTable = null;
    nearbyCashier = false;

    if (stage === "exploring") {
      let distance = Infinity;
      tables.forEach((table) => {
        const tableDistance = distanceToRect(elementBounds(table), position);
        if (tableDistance < distance) {
          distance = tableDistance;
          nearestTable = table;
        }
      });
      if (distance <= 62 && nearestTable) setTableAction(nearestTable, "座る", true);
      else nearestTable = null;
    }

    if (["seated", "decision", "thinking", "ordering", "waiting"].includes(stage) && selectedTable) {
      setTableAction(selectedTable, menuLanguage === "ja" ? "メニュー" : "View menu", true);
    }

    if (stage === "checkout-walk") {
      nearbyCashier = distanceToRect(elementBounds(cashier), position) <= 70;
      cashierAction.hidden = !nearbyCashier;
      cashierAction.querySelector(":scope > span:last-child").textContent = menuLanguage === "ja" ? "お会計" : "Pay";
    }
  }

  function renderHud() {
    hud.classList.remove("is-hidden", "is-minimal");
    const tableNumber = selectedTable?.dataset.restaurantTable;
    const seatLabel = selectedTable?.dataset.seatLabel || `${tableNumber}番テーブル`;
    const content = {
      arriving: ["いらっしゃいませ", "店員が参ります。"],
      greeting: ["いらっしゃいませ", "ご来店人数をお知らせください。"],
      exploring: ["席を選ぶ", "空いている席に近づいてください。"],
      seated: [seatLabel, "テーブルにメニューがあります。"],
      decision: [seatLabel, "店員がご注文を伺っています。"],
      thinking: [seatLabel, "メニューをご覧ください。"],
      ordering: ["ご注文", "メニューを見て注文を入力してください。"],
      waiting: ["ご注文を承りました", "店員がお席までお持ちします。"],
      served: ["", ""],
      "checkout-walk": ["レジでお会計をお願いします", "お帰りの前にレジへお越しください。"],
      payment: ["お会計", "お支払い方法を選んでください。"],
      complete: ["ありがとうございました", "お支払いが完了しました。"],
    }[stage];
    if (stage === "served") {
      hud.classList.add("is-hidden");
      return;
    }
    title.textContent = content[0];
    status.textContent = content[1];
    if (["seated", "ordering", "waiting"].includes(stage)) hud.classList.add("is-minimal");
    if (!overlay.hidden) hud.classList.add("is-hidden");
  }

  function anchorStaffBubble(){
    if(staffBubble.hidden||!isActive())return;
    const r=room.getBoundingClientRect(),person=(staff.querySelector('.npc-avatar-art')||staff).getBoundingClientRect();
    const width=staffBubble.offsetWidth,height=staffBubble.offsetHeight;
    const left=Math.max(8,Math.min(room.clientWidth-width-8,person.left-r.left+person.width/2-width/2));
    const above=person.top-r.top-height-12;
    const top=above>=8?above:Math.min(room.clientHeight-height-8,person.bottom-r.top+12);
    staffBubble.style.left=`${left}px`;staffBubble.style.top=`${Math.max(8,top)}px`;
  }

  function setBubble(key) {
    if (!key) {
      staffBubble.hidden = true;
      return;
    }
    staffBubble.innerHTML = bilingualLine(lines[key], { compact: true });
    staffBubble.hidden = !overlay.hidden;
    anchorStaffBubble();
  }

  function positionServiceElements() {
    if (!selectedTable) return;
    const table = elementBounds(selectedTable);
    const staffLeft = Math.min(room.clientWidth - 95, table.right + 25);
    const staffTop = Math.max(65, table.top - 5);
    staff.style.left = `${staffLeft}px`;
    staff.style.top = `${staffTop}px`;
    staffBubble.style.setProperty("--bubble-x", `${Math.min(room.clientWidth - 380, table.right + 95)}px`);
    staffBubble.style.setProperty("--bubble-y", `${Math.max(70, table.top - 25)}px`);
    staffTray.style.setProperty("--tray-x", `${table.left + table.width / 2}px`);
    staffTray.style.setProperty("--tray-y", `${table.top + table.height / 2}px`);
  }

  function moveStaffToTable(serving = false) {
    positionServiceElements();
    staff.classList.toggle("is-serving", serving);
  }

  function sendStaffBack(delay = 900) {
    setTimeout(() => {
      staff.classList.remove("is-serving", "is-placing");
      staff.style.removeProperty("left");
      staff.style.removeProperty("top");
      staffTray.hidden = true;
      staffBubble.hidden = true;
    }, delay);
  }

  function menuItemsMarkup() {
    const {categories,items} = restaurantFor(activeLanguage());
    return categories.map((category) => `
      <section class="menu-section" data-locale-ignore>
        <h3><span>${category.ja}</span></h3>
        <ul class="menu-list">
          ${items.filter((item) => item.category === category.id).map((item) => {
            const column = item.sprite % 4, row = Math.floor(item.sprite / 4);
            return `<li class="menu-item">${item.regional ? regionalDishArt(item) : `<span class="menu-item-art" role="img" aria-label="${item.ja}" style="--sprite-x:${column * 100 / 3}%;--sprite-y:${row * 100 / 3}%"></span>`}<span class="menu-item-copy"><strong>${item.ja}</strong><span class="menu-item-romaji">${item.romaji}</span></span><b>◈${item.price.toLocaleString("en-US")}</b></li>`;
          }).join("")}
        </ul>
      </section>`).join("");
  }

  function dialoguePaneMarkup() {
    if (stage === "seated") {
      return `<div class="server-waiting" aria-label="Waiting for the staff"><span aria-hidden="true">•••</span></div>`;
    }
    if (stage === "decision") {
      return `${bilingualLine(lines.orderQuestion)}<div class="order-readiness-options"><button class="primary-button" type="button" data-order-readiness="ready">はい、注文します。</button><button class="secondary-button" type="button" data-order-readiness="wait">まだです。もう少し時間をください。</button></div>`;
    }
    if (stage === "thinking") {
      return `<div class="server-waiting"><span aria-hidden="true">•••</span><p>メニューをご覧ください。</p></div>`;
    }
    if (stage === "ordering") {
      return `
        ${bilingualLine(orderPromptRound > 1 ? lines.orderQuestionAgain : lines.orderQuestion)}
        <form class="order-form" data-order-form>
          <label class="visually-hidden" for="restaurant-order-input">Your reply</label>
          <div class="order-input-row"><input id="restaurant-order-input" name="order" autocomplete="off" placeholder="…" enterkeyhint="send" autocapitalize="none" required><button class="primary-button bilingual-control" type="submit"><span lang="ja">注文する</span><small lang="en">Order</small></button></div>
        </form>
        <div class="order-feedback" data-order-feedback role="status"></div>`;
    }
    if (stage === "waiting") {
      return `<div class="server-response"><span class="response-mark" aria-hidden="true">✓</span>${bilingualLine(lines.accepted)}</div>`;
    }
    return "";
  }

  function renderServicePanel() {
    modalContent.innerHTML = `
      <div class="restaurant-service-layout">
        <section class="restaurant-menu-pane">
          <header class="restaurant-modal-header"><div><p class="eyebrow" data-locale-ignore>${restaurantFor(activeLanguage()).name}</p><h2 id="restaurant-modal-title">メニュー</h2></div></header>
          <div class="menu-grid">${menuItemsMarkup()}</div>
        </section>
        <section class="restaurant-dialogue-pane">${dialoguePaneMarkup()}</section>
      </div>`;
    modalContent.parentElement.scrollTop=0;
    if (stage === "ordering"&&!matchMedia('(pointer:coarse), (max-width:64rem)').matches) requestAnimationFrame(() => modalContent.querySelector("input")?.focus());
  }

  function updateOrderViewport(){
    const v=window.visualViewport;
    overlay.style.setProperty('--order-viewport-height',`${v?.height||window.innerHeight}px`);
    overlay.style.setProperty('--order-viewport-top',`${v?.offsetTop||0}px`);
  }
  window.visualViewport?.addEventListener('resize',updateOrderViewport);
  window.visualViewport?.addEventListener('scroll',updateOrderViewport);
  window.addEventListener('resize',updateOrderViewport);updateOrderViewport();

  function renderPaymentPanel() {
    modalContent.innerHTML = `
      <div class="payment-dialog">
        ${bilingualLine(lines.payment, { id: "restaurant-modal-title" })}
        <p>お預かり済み　◈${orderedItem?.price || 0}　／　追加のお支払いはありません。</p>
        <div class="payment-options">${paymentMethods.map((method) => `<button class="payment-option" type="button" data-payment-method="${method.id}" ${paymentProcessing ? "disabled" : ""}><span class="payment-icon">${method.icon}</span><span class="choice-primary" lang="ja">${method.ja}</span><small class="choice-translation" lang="en">${method.en}</small></button>`).join("")}</div>
        <div class="payment-pending" role="status" aria-label="${paymentProcessing ? "Processing payment" : ""}">${paymentProcessing ? "•••" : ""}</div>
      </div>`;
  }

  function openOverlay(mode) {
    overlayMode = mode;
    overlay.hidden = false;
    staffBubble.hidden = true;
    hud.classList.add("is-hidden");
    pressedDirections.clear();
    if (mode === "service") renderServicePanel();
    if (mode === "payment") renderPaymentPanel();
    if (mode === "greeting") modalContent.innerHTML = `<section class="venue-dialogue">${bilingualLine({ ja: "いらっしゃいませ。何名様ですか？", en: "" })}<div class="order-readiness-options"><button class="primary-button" type="button" data-restaurant-party>一人です。</button></div></section>`;
  }

  function closeOverlay() {
    if(guest.isOpen()){guest.close();return true;}
    if (overlay.hidden) return false;
    if (stage === "greeting") return true;
    overlay.hidden = true;
    overlayMode = null;
    renderHud();
    if (stage === "decision") setBubble("orderQuestion");
    if (stage === "ordering") setBubble(orderPromptRound > 1 ? "orderQuestionAgain" : "orderQuestion");
    if (stage === "payment") setBubble("payment");
    if (stage === "complete") setBubble("goodbye");
    return true;
  }

  function seatAt(table) {
    if (stage !== "exploring" || !table) return;
    selectedTable = table;
    table.classList.add("has-seated-player");
    stage = "seated";
    position = {
      x: table.offsetLeft + table.offsetWidth / 2,
      y: Math.min(room.clientHeight - 45, table.offsetTop + table.offsetHeight + 30),
    };
    player.classList.add("is-seated");
    renderPlayer();
    renderHud();
    updateNearbyAction();
    setTimeout(promptForOrder, ORDER_DELAY);
  }

  function promptForOrder() {
    if (orderPromptTriggered || stage !== "seated") return;
    orderPromptTriggered = true;
    orderPromptRound = 1;
    stage = "decision";
    moveStaffToTable(false);
    setBubble("orderQuestion");
    renderHud();
    updateNearbyAction();
    if (overlay.hidden) openOverlay("service");
    else renderServicePanel();
  }

  function answerReadiness(answer) {
    if (stage !== "decision") return;
    if (answer === "ready") {
      stage = "ordering";
      renderHud();
      updateNearbyAction();
      renderServicePanel();
      return;
    }
    stage = "thinking";
    setBubble(null);
    renderHud();
    updateNearbyAction();
    closeOverlay();
    sendStaffBack(500);
    setTimeout(promptAgainForOrder, ORDER_DELAY);
  }

  function promptAgainForOrder() {
    if (stage !== "thinking") return;
    orderPromptRound = 2;
    stage = "ordering";
    moveStaffToTable(false);
    setBubble("orderQuestionAgain");
    renderHud();
    updateNearbyAction();
    openOverlay("service");
  }

  function confirmOrder(item) {
    if (stage !== "ordering" || orderedItem) return;
    // Reserve the meal cost before serving; checkout never charges twice.
    if (!playerState.spend(item.price)) {
      const feedback=modalContent.querySelector('[data-order-feedback]');
      if(feedback){feedback.className='order-feedback is-error';feedback.textContent=stateLabels[activeLanguage()]?.insufficient||stateLabels.Japanese.insufficient;}
      return;
    }
    modalContent.querySelector('input')?.blur();
    orderedItem = item;
    stage = "waiting";
    setBubble("accepted");
    renderHud();
    updateNearbyAction();
    renderServicePanel();
    sendStaffBack(1_250);
    setTimeout(()=>{if(stage==='waiting'&&overlayMode==='service'&&!overlay.hidden)closeOverlay();},900);
    setTimeout(deliverOrder, DELIVERY_DELAY);
  }

  function deliverOrder() {
    if (deliveryTriggered || stage !== "waiting" || !selectedTable) return;
    deliveryTriggered = true;
    moveStaffToTable(true);
    staffTray.hidden = false;
    if (!overlay.hidden) closeOverlay();
    setTimeout(() => staff.classList.add("is-placing"), 750);
    setTimeout(() => {
      selectedTable.append(mealDisplay);
      mealDisplay.hidden = false;
      foodAction.hidden = false;
      stage = "served";
      setBubble("served");
      renderHud();
      updateNearbyAction();
    }, 1_300);
    sendStaffBack(2_650);
  }

  function updateEatingProgress() {
    foodAction.style.setProperty("--eat-progress", `${eatingAmount}%`);
  }

  function finishEating() {
    if (stage !== "served") return;
    playerState.consume(orderedItem);
    eatingActive = false;
    stage = "checkout-walk";
    mealDisplay.classList.add("is-eaten");
    foodAction.hidden = true;
    player.classList.remove("is-seated");
    selectedTable.classList.remove("has-seated-player");
    position = {
      x: selectedTable.offsetLeft + selectedTable.offsetWidth / 2,
      y: Math.min(room.clientHeight-45,selectedTable.offsetTop+selectedTable.offsetHeight+42),
    };
    recoverFreePosition();
    renderPlayer();
    renderHud();
    updateNearbyAction();
  }

  function eatingLoop(time) {
    const elapsed = Math.min((time - previousEatingTime) / 1000 || 0, .05);
    previousEatingTime = time;
    if (stage !== "served") {
      eatingFrame = null;
      return;
    }
    eatingAmount += (eatingActive ? EATING_RATE : -EATING_DECAY) * elapsed;
    eatingAmount = Math.max(0, Math.min(100, eatingAmount));
    updateEatingProgress();
    if (eatingAmount >= 100) {
      eatingFrame = null;
      finishEating();
      return;
    }
    if (eatingActive || eatingAmount > 0) eatingFrame = requestAnimationFrame(eatingLoop);
    else eatingFrame = null;
  }

  function beginEating() {
    if (stage !== "served" || !overlay.hidden) return;
    eatingActive = true;
    if (!eatingFrame) {
      previousEatingTime = performance.now();
      eatingFrame = requestAnimationFrame(eatingLoop);
    }
  }

  function stopEating() {
    if (stage !== "served") return;
    eatingActive = false;
    if (eatingAmount > 0 && !eatingFrame) {
      previousEatingTime = performance.now();
      eatingFrame = requestAnimationFrame(eatingLoop);
    }
  }

  function openCheckout() {
    if (stage !== "checkout-walk" || !nearbyCashier) return;
    stage = "payment";
    setBubble("payment");
    renderHud();
    openOverlay("payment");
  }

  function finishPayment(methodId) {
    if (stage !== "payment" || paymentProcessing) return;
    paymentProcessing = true;
    const method = paymentMethods.find((entry) => entry.id === methodId);
    renderPaymentPanel();
    setTimeout(() => {
      stage = "complete";
      playerState.reward("restaurant:checkout", 20);
      paymentProcessing = false;
      setBubble("goodbye");
      renderHud();
      modalContent.innerHTML = `<div class="payment-dialog payment-complete"><div class="payment-result" aria-label="Paid with ${method.en}"><strong aria-hidden="true">✓</strong></div></div>`;
      closeOverlay();
    }, 1_250);
  }

  function toggleLanguage() {
    // The selected map language is the language of every menu and interaction.
    menuLanguage = 'ja';
    if (overlayMode === "service") renderServicePanel();
    if (overlayMode === "payment") renderPaymentPanel();
    updateNearbyAction();
  }

  function interact() {
    if(guest.open())return;
    if (stage === "exploring" && nearestTable) seatAt(nearestTable);
    else if (["seated", "decision", "thinking", "ordering", "waiting"].includes(stage) && selectedTable) openOverlay("service");
    else if (stage === "checkout-walk" && nearbyCashier) openCheckout();
  }

  function movementLoop(time) {
    const elapsed = Math.min((time - previousMoveTime) / 1000 || 0, .04);
    previousMoveTime = time;
    recoverFreePosition();
    anchorStaffBubble();
    if (canMove() && pressedDirections.size) {
      const vector = [...pressedDirections].reduce((result, direction) => ({
        x: result.x + VECTORS[direction].x,
        y: result.y + VECTORS[direction].y,
      }), { x: 0, y: 0 });
      const length = Math.hypot(vector.x, vector.y) || 1;
      moveBy((vector.x / length) * MOVE_SPEED * elapsed, (vector.y / length) * MOVE_SPEED * elapsed);
    }
    requestAnimationFrame(movementLoop);
  }

  function beginMoving(direction, immediate = false) {
    if (!VECTORS[direction] || !canMove()) return;
    if (immediate && !pressedDirections.has(direction)) moveBy(VECTORS[direction].x * 8.8, VECTORS[direction].y * 8.8);
    pressedDirections.add(direction);
  }

  function stopMoving(direction) {
    pressedDirections.delete(direction);
  }

  tableActions.forEach((action) => action.addEventListener("click", () => {
    const table = action.closest("[data-restaurant-table]");
    if (stage === "exploring") seatAt(table);
    else if (table === selectedTable) openOverlay("service");
  }));
  cashierAction.addEventListener("click", openCheckout);
  closeButton.addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeOverlay();
  });
  modalContent.addEventListener("submit", (event) => {
    if (!event.target.matches("[data-order-form]")) return;
    event.preventDefault();
    const feedback = modalContent.querySelector("[data-order-feedback]");
    const item = findMenuItem(new FormData(event.target).get("order") || "");
    if (item) confirmOrder(item);
    else {
      feedback.className = "order-feedback is-error";
      feedback.innerHTML = bilingualLine(lines.unavailable, { compact: true });
      modalContent.querySelector("input")?.select();
    }
  });
  modalContent.addEventListener("click", (event) => {
    if (event.target.closest("[data-restaurant-party]") && stage === "greeting") {
      stage = "exploring";
      closeOverlay();
      sendStaffBack(200);
      renderHud();
      updateNearbyAction();
      return;
    }
    const paymentButton = event.target.closest("[data-payment-method]");
    const readinessButton = event.target.closest("[data-order-readiness]");
    if (readinessButton) answerReadiness(readinessButton.dataset.orderReadiness);
    else if (paymentButton) finishPayment(paymentButton.dataset.paymentMethod);
  });
  bindHoldCircle(app,foodAction,{canStart:()=>stage==='served'&&overlay.hidden,start:beginEating,stop:stopEating,icon:'🍴'});

  document.addEventListener("keydown", (event) => {
    if (!isActive() || app.dataset.inventoryOpen || event.target.matches("input, textarea, select")) return;
    const direction = MOVE_KEYS[event.key];
    if (direction && canMove()) {
      event.preventDefault();
      beginMoving(direction, true);
      return;
    }
    if (event.code !== "Space") return;
    event.preventDefault();
    if (stage === "served") beginEating();
    else if (!event.repeat && overlay.hidden) interact();
  });
  document.addEventListener("keyup", (event) => {
    const direction = MOVE_KEYS[event.key];
    if (direction) stopMoving(direction);
    if (event.code === "Space") stopEating();
  });

  app.querySelectorAll("[data-restaurant-direction]").forEach((button) => {
    const direction = button.dataset.restaurantDirection;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      beginMoving(direction, true);
      button.setPointerCapture?.(event.pointerId);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => button.addEventListener(eventName, () => stopMoving(direction)));
  });

  window.addEventListener("blur", () => pressedDirections.clear());
  window.addEventListener("resize", () => {
    if (!roomSize.width || !roomSize.height) return;
    const nextSize = { width: room.clientWidth, height: room.clientHeight };
    position.x *= nextSize.width / roomSize.width;
    position.y *= nextSize.height / roomSize.height;
    roomSize = nextSize;
    renderPlayer();
    if (selectedTable && ["seated", "decision", "thinking", "ordering", "waiting", "served"].includes(stage)) positionServiceElements();
    updateNearbyAction();
  });

  function start() {
    if (!started) {
      started = true;
      stage = "arriving";
      requestAnimationFrame(() => {
        placeAtEntrance();
        staff.style.left = `${position.x - 85}px`;
        staff.style.top = `${position.y - 25}px`;
        setTimeout(() => {
          stage = "greeting";
          renderHud();
          openOverlay("greeting");
        }, 1000);
      });
    } else {
      renderPlayer();
      updateNearbyAction();
    }
    renderHud();
  }

  requestAnimationFrame(movementLoop);
  function requestExit() {
    if (["arriving", "greeting"].includes(stage)) return false;
    if (!orderedItem || stage === "complete") return true;
    if (exitReminderActive) return false;
    exitReminderActive = true;
    pressedDirections.clear();
    staff.style.left = `${Math.max(35, position.x - 85)}px`;
    staff.style.top = `${Math.max(40, position.y - 25)}px`;
    staffBubble.style.setProperty("--bubble-x", `${Math.max(20, Math.min(room.clientWidth - 380, position.x - 330))}px`);
    staffBubble.style.setProperty("--bubble-y", `${Math.max(35, position.y - 90)}px`);
    setTimeout(() => {
      staffBubble.innerHTML = bilingualLine({ ja: "お客様、まだお会計がお済みではありません。レジでお支払いをお願いします。", en: "" }, { compact: true });
      staffBubble.hidden = false;
    }, 850);
    setTimeout(() => { exitReminderActive = false; sendStaffBack(0); }, 5000);
    return false;
  }
  initializeInteriorTap(app,{room,scene,getPosition:()=>position,setPosition:p=>{position=p;renderPlayer();updateNearbyAction();},canMove,isBlocked,getObstacles:()=>[counter,cashier,...tables,guest.npc],getMargins:()=>({halfX:playerBody.offsetWidth/2+5,halfY:playerBody.offsetHeight/2+5}),speed:MOVE_SPEED,pressed:pressedDirections});
  return { start, closeOverlay, requestExit };
}
