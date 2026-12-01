import { menuCategories, restaurantMenu } from "./restaurant-menu.js";

const ORDER_DELAY = 10_000;
const DELIVERY_DELAY = 15_000;
const EATING_RATE = 28;
const EATING_DECAY = 7;

const lines = {
  orderQuestion: { ja: "ご注文はお決まりですか？", en: "Are you ready to order?" },
  accepted: { ja: "かしこまりました。", en: "Certainly." },
  unavailable: { ja: "申し訳ございませんが、こちらはご用意しておりません。", en: "Sorry, we don’t have that." },
  served: { ja: "お待たせしました。", en: "Thank you for waiting. Here is your order." },
  payment: { ja: "お支払い方法はいかがなさいますか？", en: "How would you like to pay?" },
  goodbye: { ja: "ありがとうございました。またお越しくださいませ。", en: "Thank you very much. Please come again." },
};

const copy = {
  seated: {
    title: { ja: "ごゆっくりどうぞ", en: "Take your time" },
    status: { ja: "お席にご案内しました。メニューをご覧ください。", en: "You are seated. Take a look at the menu when you are ready." },
    action: { ja: "メニューを見る", en: "View menu" },
  },
  ordering: {
    title: { ja: "ご注文", en: "Ready to order?" },
    status: { ja: "店員がご注文を伺います。", en: "The server is ready to take your order." },
    action: { ja: "注文を入力する", en: "Enter your order" },
  },
  waiting: {
    title: { ja: "調理中", en: "Preparing your order" },
    status: { ja: "ただいまご用意しております。", en: "Your order is being prepared." },
    action: { ja: "メニューを見る", en: "View menu" },
  },
  served: {
    title: { ja: "お料理が届きました", en: "Your order is here" },
    status: { ja: "Eキーを長押ししてお召し上がりください。", en: "Hold E to eat or drink your order." },
    action: { ja: "長押しして食べる", en: "Hold to eat" },
  },
  payment: {
    title: { ja: "お会計", en: "Time to pay" },
    status: { ja: "お支払い方法をお選びください。", en: "Choose how you would like to pay." },
    action: { ja: "支払い方法を選ぶ", en: "Choose payment" },
  },
  complete: {
    title: { ja: "ご来店ありがとうございました", en: "Thanks for visiting" },
    status: { ja: "お会計が完了しました。またお越しください。", en: "Payment complete. We hope to see you again." },
    action: { ja: "完了", en: "Complete" },
  },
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
  const rows = second.length + 1;
  const columns = first.length + 1;
  const matrix = Array.from({ length: rows }, (_, row) => {
    const values = Array(columns).fill(0);
    values[0] = row;
    return values;
  });
  for (let column = 0; column < columns; column += 1) matrix[0][column] = column;

  for (let row = 1; row < rows; row += 1) {
    for (let column = 1; column < columns; column += 1) {
      const substitution = first[column - 1] === second[row - 1] ? 0 : 1;
      matrix[row][column] = Math.min(
        matrix[row - 1][column] + 1,
        matrix[row][column - 1] + 1,
        matrix[row - 1][column - 1] + substitution,
      );
    }
  }
  return matrix[rows - 1][columns - 1];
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

export function initializeRestaurant(app) {
  const scene = app.querySelector('[data-scene="restaurant"]');
  const overlay = app.querySelector("[data-restaurant-overlay]");
  const modalContent = app.querySelector("[data-restaurant-modal-content]");
  const closeButton = app.querySelector("[data-restaurant-close]");
  const title = app.querySelector("[data-restaurant-title]");
  const status = app.querySelector("[data-restaurant-status]");
  const control = app.querySelector("[data-restaurant-control-hint]");
  const controlLabel = control?.querySelector("span");
  const orderSummary = app.querySelector("[data-order-summary]");
  const staff = app.querySelector("[data-restaurant-staff]");
  const staffTray = app.querySelector("[data-staff-tray]");
  const staffBubble = app.querySelector("[data-staff-bubble]");
  const mealDisplay = app.querySelector("[data-meal-display]");
  const eatingProgress = app.querySelector("[data-eating-progress]");
  const progressRing = app.querySelector("[data-progress-ring]");
  const progressValue = app.querySelector("[data-progress-value]");

  let started = false;
  let stage = "seated";
  let menuLanguage = "ja";
  let overlayMode = null;
  let bubbleKey = null;
  let orderedItem = null;
  let orderPromptTriggered = false;
  let deliveryTriggered = false;
  let paymentTriggered = false;
  let paymentProcessing = false;
  let orderTimer = null;
  let deliveryTimer = null;
  let eatingFrame = null;
  let eatingActive = false;
  let eatingAmount = 0;
  let previousEatingTime = 0;

  if (!scene || !overlay || !modalContent || !control || !staff || !mealDisplay) {
    return { start() {}, closeOverlay() { return false; } };
  }

  function translated(value) {
    return value?.[menuLanguage] ?? "";
  }

  function isActive() {
    return !scene.hidden;
  }

  function itemName(item = orderedItem) {
    if (!item) return "";
    return menuLanguage === "ja" ? item.ja : item.en;
  }

  function renderBubble() {
    if (!bubbleKey) {
      staffBubble.hidden = true;
      return;
    }
    staffBubble.textContent = translated(lines[bubbleKey]);
    staffBubble.lang = menuLanguage === "ja" ? "ja" : "en";
    staffBubble.hidden = false;
  }

  function setBubble(key) {
    bubbleKey = key;
    renderBubble();
  }

  function renderHud() {
    const currentCopy = copy[stage];
    title.textContent = translated(currentCopy.title);
    status.textContent = translated(currentCopy.status);
    controlLabel.textContent = translated(currentCopy.action);
    control.hidden = stage === "complete";

    if (orderedItem) {
      orderSummary.hidden = false;
      orderSummary.innerHTML = `<strong>${menuLanguage === "ja" ? "ご注文" : "Your order"}:</strong> ${itemName()} · ¥${orderedItem.price.toLocaleString("en-US")}`;
    } else {
      orderSummary.hidden = true;
    }

    const showProgress = stage === "served" && eatingAmount > 0;
    eatingProgress.hidden = !showProgress;
    progressRing.style.setProperty("--eat-progress", `${eatingAmount}%`);
    progressValue.textContent = `${Math.round(eatingAmount)}%`;
  }

  function moveStaffToTable(className) {
    staff.classList.remove("is-at-table", "is-serving", "is-paying", "is-placing");
    requestAnimationFrame(() => staff.classList.add(className));
  }

  function sendStaffBack(delay = 900) {
    window.setTimeout(() => {
      staff.classList.remove("is-at-table", "is-serving", "is-paying", "is-placing");
      staffTray.hidden = true;
    }, delay);
  }

  function menuMarkup() {
    const isJapanese = menuLanguage === "ja";
    return `
      <header class="restaurant-modal-header">
        <div><p class="eyebrow">${isJapanese ? "お品書き" : "Ramen & Izakaya"}</p><h2 id="restaurant-modal-title">${isJapanese ? "メニュー" : "Menu"}</h2></div>
        <p class="menu-language-hint"><kbd>R</kbd> ${isJapanese ? "English menu" : "日本語メニュー"}</p>
      </header>
      ${stage === "ordering" ? `<p class="menu-staff-callout">${translated(lines.orderQuestion)} ${isJapanese ? "メニューを閉じて注文してください。" : "Close the menu when you are ready to order."}</p>` : ""}
      <div class="menu-grid">
        ${menuCategories.map((category) => `
          <section class="menu-section">
            <h3>${isJapanese ? category.ja : category.en}</h3>
            <ul class="menu-list">
              ${restaurantMenu.filter((item) => item.category === category.id).map((item) => `<li class="menu-item"><strong>${isJapanese ? item.ja : item.en}</strong><span>¥${item.price.toLocaleString("en-US")}</span></li>`).join("")}
            </ul>
          </section>`).join("")}
      </div>`;
  }

  function renderMenu() {
    modalContent.innerHTML = menuMarkup();
  }

  function renderOrderDialog() {
    const isJapanese = menuLanguage === "ja";
    modalContent.innerHTML = `
      <div class="order-dialog">
        <p class="eyebrow">${isJapanese ? "ご注文" : "Your order"}</p>
        <h2 id="restaurant-modal-title">${translated(lines.orderQuestion)}</h2>
        <div class="staff-question" lang="${isJapanese ? "ja" : "en"}">${translated(lines.orderQuestion)}<small>${isJapanese ? lines.orderQuestion.en : lines.orderQuestion.ja}</small></div>
        <form class="order-form" data-order-form>
          <label for="restaurant-order-input">${isJapanese ? "メニューの料理または飲み物を入力してください" : "Type a food or drink from the menu"}</label>
          <div class="order-input-row">
            <input id="restaurant-order-input" name="order" autocomplete="off" placeholder="${isJapanese ? "例：味噌ラーメン" : "e.g. Miso ramen"}" required>
            <button class="primary-button" type="submit">${isJapanese ? "注文する" : "Order"}</button>
          </div>
        </form>
        <p class="order-feedback" data-order-feedback role="status">${isJapanese ? "日本語または英語で入力できます。" : "Japanese and English menu names both work."}</p>
        <div class="order-dialog-actions"><button class="secondary-button" type="button" data-open-restaurant-menu>${isJapanese ? "メニューを見る" : "View menu"}</button></div>
      </div>`;
    requestAnimationFrame(() => modalContent.querySelector("input")?.focus());
  }

  function renderPaymentDialog() {
    const isJapanese = menuLanguage === "ja";
    modalContent.innerHTML = `
      <div class="payment-dialog">
        <p class="eyebrow">${isJapanese ? "お会計" : "Checkout"}</p>
        <h2 id="restaurant-modal-title">${translated(lines.payment)}</h2>
        <div class="payment-options">
          ${paymentMethods.map((method) => `<button class="payment-option" type="button" data-payment-method="${method.id}" ${paymentProcessing ? "disabled" : ""}><span class="payment-icon">${method.icon}</span><span>${isJapanese ? method.ja : method.en}</span></button>`).join("")}
        </div>
        <p class="order-feedback" role="status">${paymentProcessing ? (isJapanese ? "お支払いを処理しています…" : "Processing payment…") : ""}</p>
      </div>`;
  }

  function openOverlay(mode) {
    overlayMode = mode;
    overlay.hidden = false;
    if (mode === "menu") renderMenu();
    if (mode === "order") renderOrderDialog();
    if (mode === "payment") renderPaymentDialog();
  }

  function openMenu() {
    if (["seated", "ordering", "waiting"].includes(stage)) openOverlay("menu");
  }

  function openOrderDialog() {
    if (stage === "ordering") openOverlay("order");
  }

  function openPaymentDialog() {
    if (stage === "payment") openOverlay("payment");
  }

  function closeOverlay() {
    if (overlay.hidden) return false;
    const closingMode = overlayMode;
    overlay.hidden = true;
    overlayMode = null;
    if (closingMode === "menu" && stage === "ordering" && isActive()) {
      window.setTimeout(openOrderDialog, 180);
    }
    return true;
  }

  function promptForOrder() {
    if (orderPromptTriggered || stage !== "seated") return;
    orderPromptTriggered = true;
    stage = "ordering";
    moveStaffToTable("is-at-table");
    setBubble("orderQuestion");
    renderHud();
    if (overlayMode === "menu") renderMenu();
    else if (isActive()) window.setTimeout(openOrderDialog, 850);
  }

  function mealMarkup(item) {
    const label = `<small>${itemName(item)}</small>`;
    if (item.type === "ramen") {
      return `<div class="ramen-bowl"><span class="ramen-broth"></span><span class="ramen-noodles"></span><span class="ramen-egg"></span><span class="ramen-nori"></span></div>${label}`;
    }
    if (item.type === "drink") return `<div class="drink-glass"></div>${label}`;
    return `<div class="food-plate"><span></span></div>${label}`;
  }

  function renderMeal() {
    if (!orderedItem || !["served", "payment", "complete"].includes(stage)) {
      mealDisplay.hidden = true;
      return;
    }
    mealDisplay.className = `meal-display meal-${orderedItem.type}${orderedItem.broth ? ` broth-${orderedItem.broth}` : ""}${["payment", "complete"].includes(stage) ? " is-empty" : ""}`;
    mealDisplay.innerHTML = mealMarkup(orderedItem);
    mealDisplay.hidden = false;
  }

  function deliverOrder() {
    if (deliveryTriggered || stage !== "waiting" || !orderedItem) return;
    deliveryTriggered = true;
    moveStaffToTable("is-serving");
    staffTray.hidden = false;
    bubbleKey = null;
    renderBubble();

    window.setTimeout(() => staff.classList.add("is-placing"), 750);
    window.setTimeout(() => {
      stage = "served";
      staffTray.hidden = true;
      setBubble("served");
      renderMeal();
      renderHud();
    }, 1_350);
    sendStaffBack(2_650);
  }

  function confirmOrder(item) {
    if (stage !== "ordering" || orderedItem) return;
    orderedItem = item;
    stage = "waiting";
    setBubble("accepted");
    renderHud();
    modalContent.innerHTML = `
      <div class="order-dialog">
        <p class="eyebrow">${menuLanguage === "ja" ? "ご注文を承りました" : "Order confirmed"}</p>
        <h2 id="restaurant-modal-title">${translated(lines.accepted)}</h2>
        <div class="payment-result"><strong>${itemName(item)}</strong>¥${item.price.toLocaleString("en-US")}</div>
      </div>`;
    deliveryTimer = window.setTimeout(deliverOrder, DELIVERY_DELAY);
    sendStaffBack(1_300);
    window.setTimeout(() => {
      if (overlayMode === "order" && stage === "waiting") closeOverlay();
    }, 1_400);
  }

  function updateEatingProgress() {
    progressRing.style.setProperty("--eat-progress", `${eatingAmount}%`);
    progressValue.textContent = `${Math.round(eatingAmount)}%`;
    eatingProgress.hidden = eatingAmount <= 0 || stage !== "served";
  }

  function finishEating() {
    if (stage !== "served" || paymentTriggered) return;
    paymentTriggered = true;
    eatingActive = false;
    eatingAmount = 100;
    stage = "payment";
    renderMeal();
    renderHud();
    moveStaffToTable("is-paying");
    setBubble("payment");
    window.setTimeout(() => {
      if (isActive() && overlay.hidden && stage === "payment") openPaymentDialog();
    }, 850);
  }

  function eatingLoop(time) {
    const elapsed = Math.min((time - previousEatingTime) / 1000 || 0, 0.05);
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

  function finishPayment(methodId) {
    if (stage !== "payment" || paymentProcessing) return;
    paymentProcessing = true;
    const method = paymentMethods.find((entry) => entry.id === methodId);
    renderPaymentDialog();
    window.setTimeout(() => {
      stage = "complete";
      paymentProcessing = false;
      setBubble("goodbye");
      renderHud();
      modalContent.innerHTML = `
        <div class="payment-dialog">
          <p class="eyebrow">${menuLanguage === "ja" ? "お支払い完了" : "Payment complete"}</p>
          <h2 id="restaurant-modal-title">${translated(lines.goodbye)}</h2>
          <div class="payment-result"><strong>✓ ${menuLanguage === "ja" ? method.ja : method.en}</strong>${menuLanguage === "ja" ? "お支払いが完了しました。" : "Your payment was successful."}</div>
        </div>`;
      sendStaffBack(1_500);
    }, 1_250);
  }

  function toggleMenuLanguage() {
    menuLanguage = menuLanguage === "ja" ? "en" : "ja";
    renderHud();
    renderBubble();
    renderMeal();
    if (overlayMode === "menu") renderMenu();
    if (overlayMode === "order") renderOrderDialog();
    if (overlayMode === "payment") renderPaymentDialog();
  }

  function primaryAction() {
    if (stage === "seated" || stage === "waiting") openMenu();
    else if (stage === "ordering") openOrderDialog();
    else if (stage === "payment") openPaymentDialog();
  }

  closeButton.addEventListener("click", closeOverlay);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeOverlay();
  });
  modalContent.addEventListener("click", (event) => {
    if (event.target.closest("[data-open-restaurant-menu]")) openMenu();
    const paymentButton = event.target.closest("[data-payment-method]");
    if (paymentButton) finishPayment(paymentButton.dataset.paymentMethod);
  });
  modalContent.addEventListener("submit", (event) => {
    if (!event.target.matches("[data-order-form]")) return;
    event.preventDefault();
    const feedback = modalContent.querySelector("[data-order-feedback]");
    const item = findMenuItem(new FormData(event.target).get("order") || "");
    if (item) {
      feedback.className = "order-feedback is-success";
      feedback.textContent = translated(lines.accepted);
      confirmOrder(item);
    } else {
      feedback.className = "order-feedback is-error";
      feedback.textContent = translated(lines.unavailable);
      modalContent.querySelector("input")?.select();
    }
  });

  control.addEventListener("click", () => {
    if (stage !== "served") primaryAction();
  });
  control.addEventListener("pointerdown", (event) => {
    if (stage !== "served") return;
    event.preventDefault();
    beginEating();
    control.setPointerCapture?.(event.pointerId);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
    control.addEventListener(eventName, stopEating);
  });

  document.addEventListener("keydown", (event) => {
    if (!isActive() || event.target.matches("input, textarea, select")) return;
    if ((event.key === "r" || event.key === "R") && overlayMode === "menu") {
      event.preventDefault();
      toggleMenuLanguage();
      return;
    }
    if (event.key !== "e" && event.key !== "E") return;
    event.preventDefault();
    if (stage === "served") beginEating();
    else if (!event.repeat && overlay.hidden) primaryAction();
  });
  document.addEventListener("keyup", (event) => {
    if (event.key === "e" || event.key === "E") stopEating();
  });

  function start() {
    if (!started) {
      started = true;
      stage = "seated";
      menuLanguage = "ja";
      orderTimer = window.setTimeout(promptForOrder, ORDER_DELAY);
    }
    renderHud();
    renderBubble();
    renderMeal();
    if (stage === "ordering" && overlay.hidden) window.setTimeout(openOrderDialog, 350);
    if (stage === "payment" && overlay.hidden) window.setTimeout(openPaymentDialog, 350);
  }

  renderHud();
  return { start, closeOverlay };
}
