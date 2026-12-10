import { sceneTimeout as setTimeout } from "./scene-time.js?v=pause-18";
import { productById } from "./catalog.js?v=neighbors-88";
import { playerState, stateLabels } from "./player-state.js?v=comfort-76";
import {createInventoryStore} from './inventory-store.js?v=neighbors-88';
import {travelText,travelDocumentArt} from './travel-items.js?v=stay-36';

const CAPACITY = 10;

export function initializeInventory(app, { onBeforeOpen } = {}) {
  const overlay = app.querySelector("[data-inventory-overlay]");
  const gameScreen = app.querySelector('[data-screen="game"]');
  const grid = app.querySelector("[data-inventory-grid]");
  const detail = app.querySelector("[data-inventory-detail]");
  const quickSlots = app.querySelector("[data-quick-slots]");
  const countLabels = app.querySelectorAll("[data-inventory-count], [data-inventory-total]");
  let storage;try{storage=localStorage;}catch{}
  const model=createInventoryStore(storage);
  let stacks = model.stacks;
  let selectedId = null;

  function total() {
    return model.total();
  }

  function renderSlot(stack, index) {
    if (!stack) return `<button class="inventory-slot is-empty" type="button" disabled aria-label="Empty slot"><span>${String(index + 1).padStart(2, "0")}</span></button>`;
    const product = productById(stack.productId);
    return `<button class="inventory-slot${selectedId === product.id ? " is-selected" : ""}" type="button" data-inventory-item="${product.id}"><span class="item-icon" aria-hidden="true">${product.icon}</span><strong>${product.ja}</strong>${stack.quantity > 1 ? `<b>×${stack.quantity}</b>` : ""}</button>`;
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
    if(product.protected){const language=app.dataset.learningLanguage||'Japanese';detail.innerHTML=`<div class="inventory-confirm"><div class="inventory-document">${travelDocumentArt(product.type==='document'?'passport':'key',language)}<h3>${product.ja}</h3><p>${travelText(language,product.type==='document'?'passportInfo':'keyInfo')}</p></div><button class="secondary-button" data-inventory-cancel>${text.cancel}</button></div>`;return;}
    detail.innerHTML = `<div class="inventory-confirm"><span class="item-icon" aria-hidden="true">${product.icon}</span><div><h3>${usable ? product.type === "book" ? text.askBook : text.ask : text.unavailable}</h3><strong>${product.ja}</strong></div><div class="inventory-actions">${usable ? `<button class="primary-button" type="button" data-inventory-use>${product.type === "book" ? text.read : text.use}</button>` : ""}<button class="secondary-button" type="button" data-inventory-cancel>${text.cancel}</button><button class="text-button" type="button" data-inventory-discard>${text.discard}</button></div></div>`;
  }

  function render() {
    app.querySelector('[data-inventory-close]').setAttribute('aria-label',travelText(app.dataset.learningLanguage||'Japanese','close'));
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
    return model.canAdd(cart);
  }

  function addPurchased(cart, { alreadyPaid = false, cost } = {}) {
    if (!playerState.canPlay()) return false;
    if (!canAdd(cart)) return false;
    const price = cost ?? cart.reduce((sum, entry) => sum + productById(entry.productId).price * entry.quantity, 0);
    const mood = cart.reduce((sum, entry) => sum + (["fashion", "gifts"].includes(productById(entry.productId).store) ? 12 * entry.quantity : 0), 0);
    const deliver = () => model.add(cart);
    if (alreadyPaid) { if(!deliver())return false; if (mood) playerState.change(0, mood); }
    else if (!playerState.purchase(price, deliver, mood)) return false;
    stacks=model.stacks;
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
    if(product.protected)return;
    if (use && !playerState.consume(product)) return;
    if (!use || product.type !== "book") model.remove(product.id);
    stacks=model.stacks;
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
  playerState.subscribe(()=>{if(model.refresh()){stacks=model.stacks;selectedId=null;render();}});
  const give=(id,data)=>{const result=model.grant(id,data);stacks=model.stacks;render();return result;};
  const take=id=>{const result=model.remove(id,{allowProtected:true});stacks=model.stacks;render();return result;};
  return { addPurchased, canAdd, close,open, isOpen: () => !overlay.hidden, total,has:model.has,get:model.item,canReceive:id=>model.has(id)||total()<CAPACITY,give,take };
}
