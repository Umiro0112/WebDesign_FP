import { sceneTimeout as setTimeout } from "./scene-time.js?v=pause-18";
import { productById } from "./catalog.js?v=pause-18";
import { playerState, stateLabels } from "./player-state.js?v=pause-18";

const STORAGE_KEY = "neighborhood-item-inventory";
const CAPACITY = 10;

export function initializeInventory(app, { onBeforeOpen } = {}) {
  const overlay = app.querySelector("[data-inventory-overlay]");
  const gameScreen = app.querySelector('[data-screen="game"]');
  const grid = app.querySelector("[data-inventory-grid]");
  const detail = app.querySelector("[data-inventory-detail]");
  const quickSlots = app.querySelector("[data-quick-slots]");
  const countLabels = app.querySelectorAll("[data-inventory-count], [data-inventory-total]");
  let stacks = read();
  let selectedId = null;

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(value) ? value.filter((entry) => productById(entry.productId) && entry.quantity > 0) : [];
    } catch {
      return [];
    }
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stacks)); } catch { /* Keep the in-memory inventory. */ }
  }

  function total() {
    return stacks.reduce((sum, stack) => sum + stack.quantity, 0);
  }

  function renderSlot(stack, index) {
    if (!stack) return `<button class="inventory-slot is-empty" type="button" disabled aria-label="Empty slot"><span>${String(index + 1).padStart(2, "0")}</span></button>`;
    const product = productById(stack.productId);
    return `<button class="inventory-slot${selectedId === product.id ? " is-selected" : ""}" type="button" data-inventory-item="${product.id}"><span class="item-icon" aria-hidden="true">${product.icon}</span><strong>${product.ja}</strong><small>${product.en}</small>${stack.quantity > 1 ? `<b>×${stack.quantity}</b>` : ""}</button>`;
  }

  function renderDetail() {
    const stack = stacks.find((entry) => entry.productId === selectedId);
    if (!stack) {
      detail.hidden = true;
      detail.innerHTML = "";
      return;
    }
    const product = productById(stack.productId);
    const usable = ["food", "drink", "medicine", "book"].includes(product.type);
    const text = stateLabels[app.dataset.learningLanguage] || stateLabels.Japanese;
    detail.hidden = false;
    detail.innerHTML = `<div class="inventory-confirm"><span class="item-icon" aria-hidden="true">${product.icon}</span><div><h3>${usable ? product.type === "book" ? text.askBook : text.ask : text.unavailable}</h3><strong>${product.ja}</strong></div><div class="inventory-actions">${usable ? `<button class="primary-button" type="button" data-inventory-use>${product.type === "book" ? text.read : text.use}</button>` : ""}<button class="secondary-button" type="button" data-inventory-cancel>${text.cancel}</button><button class="text-button" type="button" data-inventory-discard>${text.discard}</button></div></div>`;
  }

  function render() {
    const slots = Array.from({ length: CAPACITY }, (_, index) => stacks[index] || null);
    grid.innerHTML = slots.map(renderSlot).join("");
    quickSlots.innerHTML = Array.from({ length: 3 }, (_, index) => {
      const stack = stacks[index];
      if (!stack) return `<span class="quick-slot"><b>${index + 1}</b></span>`;
      const product = productById(stack.productId);
      return `<span class="quick-slot has-item" title="${product.en}"><b>${index + 1}</b><span aria-hidden="true">${product.icon}</span>${stack.quantity > 1 ? `<small>×${stack.quantity}</small>` : ""}</span>`;
    }).join("");
    countLabels.forEach((label) => { label.textContent = label.hasAttribute("data-inventory-total") ? String(total()) : `${total()}/${CAPACITY}`; });
    renderDetail();
  }

  function canAdd(cart) {
    const incoming = cart.reduce((sum, entry) => sum + entry.quantity, 0);
    return total() + incoming <= CAPACITY;
  }

  function addPurchased(cart, { alreadyPaid = false, cost } = {}) {
    if (!playerState.canPlay()) return false;
    if (!canAdd(cart)) return false;
    const price = cost ?? cart.reduce((sum, entry) => sum + productById(entry.productId).price * entry.quantity, 0);
    const mood = cart.reduce((sum, entry) => sum + (["fashion", "gifts"].includes(productById(entry.productId).store) ? 12 * entry.quantity : 0), 0);
    const deliver = () => { cart.forEach((entry) => {
      const stack = stacks.find((item) => item.productId === entry.productId);
      if (stack) stack.quantity += entry.quantity;
      else stacks.push({ productId: entry.productId, quantity: entry.quantity });
    }); return true; };
    if (alreadyPaid) { deliver(); if (mood) playerState.change(0, mood); }
    else if (!playerState.purchase(price, deliver, mood)) return false;
    save();
    render();
    return true;
  }

  function open() {
    if(app.dataset.stationTraveling)return;
    if (!gameScreen?.classList.contains("is-active")) return;
    onBeforeOpen?.();
    selectedId = null;
    overlay.hidden = false;
    app.dataset.inventoryOpen = "true";
    render();
  }

  function close() {
    if (overlay.hidden) return false;
    overlay.hidden = true;
    selectedId = null;
    delete app.dataset.inventoryOpen;
    return true;
  }

  function removeSelected(use = false) {
    const stack = stacks.find((entry) => entry.productId === selectedId);
    if (!stack) return;
    const product = productById(stack.productId);
    if (use && !playerState.consume(product)) return;
    if (!use || product.type !== "book") stack.quantity -= 1;
    if (stack.quantity <= 0) stacks = stacks.filter((entry) => entry !== stack);
    save();
    selectedId = null;
    render();
    if (use) {
      detail.hidden = false;
      detail.innerHTML = `<div class="inventory-feedback"><span aria-hidden="true">${product.type === "book" ? "📖" : product.type === "drink" ? "🥤" : "✨"}</span><strong>${(stateLabels[app.dataset.learningLanguage] || stateLabels.Japanese).used}</strong></div>`;
      setTimeout(() => { if (!overlay.hidden) renderDetail(); }, 1_100);
    }
  }

  app.querySelector("[data-inventory-open]").addEventListener("click", open);
  app.querySelector("[data-inventory-close]").addEventListener("click", close);
  overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
  grid.addEventListener("click", (event) => {
    const item = event.target.closest("[data-inventory-item]");
    if (!item) return;
    selectedId = item.dataset.inventoryItem;
    render();
  });
  detail.addEventListener("click", (event) => {
    if (event.target.closest("[data-inventory-use]")) removeSelected(true);
    if (event.target.closest("[data-inventory-discard]")) removeSelected(false);
    if (event.target.closest("[data-inventory-cancel]")) { selectedId = null; render(); }
  });
  document.addEventListener("keydown", (event) => {
    if (event.target.matches("input, textarea, select")) return;
    if (event.key === "Tab") {
      event.preventDefault();
      if (overlay.hidden) open(); else close();
    } else if (event.key === "Escape" && !overlay.hidden) {
      event.preventDefault();
      event.stopImmediatePropagation();
      close();
    }
  });

  render();
  return { addPurchased, canAdd, close, isOpen: () => !overlay.hidden, total };
}
