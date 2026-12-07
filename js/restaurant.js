import { menuCategories, restaurantMenu } from "./restaurant-menu.js?v=20261207-9";

const ORDER_DELAY = 10_000;
const DELIVERY_DELAY = 15_000;
const MOVE_SPEED = 235;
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
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[ァ-ヶ]/g, (character) => String.fromCharCode(character.charCodeAt(0) - 0x60))
    .replace(/[^a-z0-9ぁ-ん一-龯]/g, "");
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

function findMenuItem(value) {
  const query = normalize(value);
  if (!query) return null;
  const candidates = restaurantMenu.flatMap((item) =>
    [item.ja, item.en, ...(item.aliases ?? [])].map((name) => ({ item, value: normalize(name) })),
  );
  const exact = candidates.find(({ value: candidate }) =>
    candidate === query || (candidate.length >= 3 && query.includes(candidate)),
  );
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
  let deliveryTriggered = false;
  let paymentProcessing = false;
  let eatingAmount = 0;
  let eatingActive = false;
  let eatingFrame = null;
  let previousEatingTime = 0;
  let previousMoveTime = performance.now();
  const pressedDirections = new Set();

  if (!scene || !room || !player || !playerBody || !overlay || !modalContent || !staff || !cashier) {
    return { start() {}, closeOverlay() { return false; } };
  }

  function bilingualLine(value, { id = "", compact = false } = {}) {
    const primaryTag = compact ? "span" : "h2";
    const idAttribute = id ? ` id="${id}"` : "";
    return `<div class="conversation-line${compact ? " is-compact" : ""}"><${primaryTag}${idAttribute} class="dialogue-primary" lang="ja">${value.ja}</${primaryTag}><p class="dialogue-translation" lang="en">${value.en}</p></div>`;
  }

  function isActive() {
    return !scene.hidden;
  }

  function canMove() {
    return isActive() && overlay.hidden && !app.dataset.inventoryOpen && ["exploring", "checkout-walk", "complete"].includes(stage);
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
    position = { x: roomSize.width / 2, y: roomSize.height - 72 };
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

    const obstacles = [counter, cashier, ...tables];
    return obstacles.some((obstacle) => {
      const rect = elementBounds(obstacle);
      return (
        nextPosition.x + halfWidth > rect.left && nextPosition.x - halfWidth < rect.right &&
        nextPosition.y + halfHeight > rect.top && nextPosition.y - halfHeight < rect.bottom
      );
    });
  }

  function moveBy(deltaX, deltaY) {
    if (!canMove()) return;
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
    tables.forEach((table) => setTableAction(table, "Take a seat", false));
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
      if (distance <= 62 && nearestTable) setTableAction(nearestTable, "Take a seat", true);
      else nearestTable = null;
    }

    if (["seated", "ordering", "waiting"].includes(stage) && selectedTable) {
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
    const content = {
      exploring: ["Find a table", "Walk close to any open table."],
      seated: [`Table ${tableNumber}`, "The menu is on the table."],
      ordering: ["Order at your table", "Browse the menu and type your order."],
      waiting: ["Order sent", "The staff will bring it to your table."],
      served: ["", ""],
      "checkout-walk": ["Pay before you leave", "Walk to the checkout counter beside the entrance."],
      payment: ["Checkout", "Choose a payment method."],
      complete: ["Thanks for visiting", "Payment complete. You can return to the street."],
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

  function setBubble(key) {
    if (!key) {
      staffBubble.hidden = true;
      return;
    }
    staffBubble.innerHTML = bilingualLine(lines[key], { compact: true });
    staffBubble.hidden = !overlay.hidden;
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
    window.setTimeout(() => {
      staff.classList.remove("is-serving", "is-placing");
      staff.style.removeProperty("left");
      staff.style.removeProperty("top");
      staffTray.hidden = true;
      staffBubble.hidden = true;
    }, delay);
  }

  function menuItemsMarkup() {
    const isJapanese = menuLanguage === "ja";
    return menuCategories.map((category) => `
      <section class="menu-section">
        <h3><span>${isJapanese ? category.ja : category.en}</span><small>${isJapanese ? category.en : category.ja}</small></h3>
        <ul class="menu-list">
          ${restaurantMenu.filter((item) => item.category === category.id).map((item) => {
            const column = item.sprite % 4, row = Math.floor(item.sprite / 4);
            return `<li class="menu-item"><span class="menu-item-art" role="img" aria-label="${item.en}" style="--sprite-x:${column * 100 / 3}%;--sprite-y:${row * 100 / 3}%"></span><span class="menu-item-copy"><strong lang="${isJapanese ? "ja" : "en"}">${isJapanese ? item.ja : item.en}</strong><small lang="${isJapanese ? "en" : "ja"}">${isJapanese ? item.en : item.ja}</small></span><b>¥${item.price.toLocaleString("en-US")}</b></li>`;
          }).join("")}
        </ul>
      </section>`).join("");
  }

  function dialoguePaneMarkup() {
    if (stage === "seated") {
      return `<div class="server-waiting" aria-label="Waiting for the staff"><span aria-hidden="true">•••</span></div>`;
    }
    if (stage === "ordering") {
      return `
        ${bilingualLine(lines.orderQuestion)}
        <form class="order-form" data-order-form>
          <label class="visually-hidden" for="restaurant-order-input">Your reply</label>
          <div class="order-input-row"><input id="restaurant-order-input" name="order" autocomplete="off" placeholder="…" required><button class="primary-button bilingual-control" type="submit"><span lang="ja">注文する</span><small lang="en">Order</small></button></div>
        </form>
        <div class="order-feedback" data-order-feedback role="status"></div>`;
    }
    if (stage === "waiting") {
      return `<div class="server-response"><span class="response-mark" aria-hidden="true">✓</span>${bilingualLine(lines.accepted)}</div>`;
    }
    return "";
  }

  function renderServicePanel() {
    const isJapanese = menuLanguage === "ja";
    modalContent.innerHTML = `
      <div class="restaurant-service-layout">
        <section class="restaurant-menu-pane">
          <header class="restaurant-modal-header"><div><p class="eyebrow">${isJapanese ? "お品書き" : "Ramen & Izakaya"}</p><h2 id="restaurant-modal-title">${isJapanese ? "メニュー" : "Menu"}</h2></div><p class="menu-language-hint"><kbd>R</kbd> ${isJapanese ? "English" : "日本語"}</p></header>
          <div class="menu-grid">${menuItemsMarkup()}</div>
        </section>
        <section class="restaurant-dialogue-pane">${dialoguePaneMarkup()}</section>
      </div>`;
    if (stage === "ordering") requestAnimationFrame(() => modalContent.querySelector("input")?.focus());
  }

  function renderPaymentPanel() {
    modalContent.innerHTML = `
      <div class="payment-dialog">
        ${bilingualLine(lines.payment, { id: "restaurant-modal-title" })}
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
  }

  function closeOverlay() {
    if (overlay.hidden) return false;
    overlay.hidden = true;
    overlayMode = null;
    renderHud();
    if (stage === "ordering") setBubble("orderQuestion");
    if (stage === "payment") setBubble("payment");
    if (stage === "complete") setBubble("goodbye");
    return true;
  }

  function seatAt(table) {
    if (stage !== "exploring" || !table) return;
    selectedTable = table;
    stage = "seated";
    position = {
      x: table.offsetLeft + table.offsetWidth / 2,
      y: Math.min(room.clientHeight - 45, table.offsetTop + table.offsetHeight + 30),
    };
    player.classList.add("is-seated");
    renderPlayer();
    renderHud();
    updateNearbyAction();
    window.setTimeout(promptForOrder, ORDER_DELAY);
  }

  function promptForOrder() {
    if (orderPromptTriggered || stage !== "seated") return;
    orderPromptTriggered = true;
    stage = "ordering";
    moveStaffToTable(false);
    setBubble("orderQuestion");
    renderHud();
    updateNearbyAction();
    if (overlayMode === "service") renderServicePanel();
  }

  function confirmOrder(item) {
    if (stage !== "ordering" || orderedItem) return;
    orderedItem = item;
    stage = "waiting";
    setBubble("accepted");
    renderHud();
    updateNearbyAction();
    renderServicePanel();
    sendStaffBack(1_250);
    window.setTimeout(deliverOrder, DELIVERY_DELAY);
  }

  function deliverOrder() {
    if (deliveryTriggered || stage !== "waiting" || !selectedTable) return;
    deliveryTriggered = true;
    moveStaffToTable(true);
    staffTray.hidden = false;
    if (!overlay.hidden) closeOverlay();
    window.setTimeout(() => staff.classList.add("is-placing"), 750);
    window.setTimeout(() => {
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
    eatingActive = false;
    stage = "checkout-walk";
    mealDisplay.classList.add("is-eaten");
    foodAction.hidden = true;
    player.classList.remove("is-seated");
    position = {
      x: selectedTable.offsetLeft + selectedTable.offsetWidth / 2,
      y: Math.min(room.clientHeight - 45, selectedTable.offsetTop + selectedTable.offsetHeight + 38),
    };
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
    window.setTimeout(() => {
      stage = "complete";
      paymentProcessing = false;
      setBubble("goodbye");
      renderHud();
      modalContent.innerHTML = `<div class="payment-dialog payment-complete">${bilingualLine(lines.goodbye, { id: "restaurant-modal-title" })}<div class="payment-result" aria-label="Paid with ${method.en}"><strong aria-hidden="true">✓</strong></div></div>`;
    }, 1_250);
  }

  function toggleLanguage() {
    menuLanguage = menuLanguage === "ja" ? "en" : "ja";
    if (overlayMode === "service") renderServicePanel();
    if (overlayMode === "payment") renderPaymentPanel();
    updateNearbyAction();
  }

  function interact() {
    if (stage === "exploring" && nearestTable) seatAt(nearestTable);
    else if (["seated", "ordering", "waiting"].includes(stage) && selectedTable) openOverlay("service");
    else if (stage === "checkout-walk" && nearbyCashier) openCheckout();
  }

  function movementLoop(time) {
    const elapsed = Math.min((time - previousMoveTime) / 1000 || 0, .04);
    previousMoveTime = time;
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
    if (immediate && !pressedDirections.has(direction)) moveBy(VECTORS[direction].x * 11, VECTORS[direction].y * 11);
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
    const paymentButton = event.target.closest("[data-payment-method]");
    if (paymentButton) finishPayment(paymentButton.dataset.paymentMethod);
  });
  foodAction.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    beginEating();
    foodAction.setPointerCapture?.(event.pointerId);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => foodAction.addEventListener(eventName, stopEating));

  document.addEventListener("keydown", (event) => {
    if (!isActive() || app.dataset.inventoryOpen || event.target.matches("input, textarea, select")) return;
    if ((event.key === "r" || event.key === "R") && overlayMode === "service") {
      event.preventDefault();
      toggleLanguage();
      return;
    }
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
    if (selectedTable && ["seated", "ordering", "waiting", "served"].includes(stage)) positionServiceElements();
    updateNearbyAction();
  });

  function start() {
    if (!started) {
      started = true;
      requestAnimationFrame(placeAtEntrance);
    } else {
      renderPlayer();
      updateNearbyAction();
    }
    renderHud();
  }

  requestAnimationFrame(movementLoop);
  return { start, closeOverlay };
}
