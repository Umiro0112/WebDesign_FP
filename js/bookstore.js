import {bookEnglishTitle,bookEnglishDescription} from './book-glosses.js?v=neighbors-88';
export {bookEnglishDescription} from './book-glosses.js?v=neighbors-88';
import {activeLanguage} from './locale-core.js?v=neighbors-88';
import { sceneTimeout as setTimeout } from "./scene-time.js?v=pause-18";
import { venueProductById, productsForVenueZone } from "./venue-data.js?v=pause-18";
import { playerState } from "./player-state.js?v=comfort-76";

const titleGloss = book => bookEnglishTitle(book,activeLanguage());
const cover = (book, color = "#739b86") => `<span class="book-cover" style="--book-color:${color}"><strong data-english-gloss="${titleGloss(book)}">${book.ja}</strong><span class="book-cover-art" aria-hidden="true"><i></i><i></i></span><span class="book-blurb" data-english-gloss="${bookEnglishDescription(book,activeLanguage())}">${book.description}</span></span>`;
const say = (text) => `<div class="conversation-line"><h2 class="dialogue-primary" lang="ja">${text}</h2></div>`;

export function initializeBookstore({ content, inventory, close, showToast, renderGuide }) {
  let cart = [], selected = null, stage = "question", paying = false;
  const count = () => cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = () => cart.reduce((sum, item) => sum + venueProductById(item.productId).price * item.quantity, 0);
  function renderShelf(zone) {
    const products = productsForVenueZone("bookstore", zone.id);
    content.innerHTML = `<section class="pharmacy-shelf-view bookstore-shelf"><header><h2>${zone.label}</h2><p>買い物かご　${count()}/10</p></header><div class="pharmacy-shelf-rows">${products.map((book) => `<section><h3 data-english-gloss="${titleGloss(book)}">${book.ja}</h3><div class="book-stock-row">${Array.from({ length: 4 }, () => `<button type="button" class="pharmacy-stock-item book-stock-item" data-book-select="${book.id}">${cover(book, zone.color)}<span class="pharmacy-price-tag"><span data-english-gloss="${titleGloss(book)}">${book.ja}</span><b>¥${book.price}</b></span><span class="pharmacy-hover-description" lang="en" data-locale-ignore>${bookEnglishDescription(book,activeLanguage())}</span></button>`).join("")}</div></section>`).join("")}</div></section>`;
    stage = "shelf";
  }
  function renderCounter() {
    if (!cart.length && stage !== "complete") { renderGuide(); return; }
    const items = `<section class="checkout-cart"><header><h2>買い物かご</h2><strong>${count()}/10</strong></header><div class="checkout-items">${cart.map((item) => { const book = venueProductById(item.productId); return `<button class="checkout-item${selected === book.id ? " is-selected" : ""}" data-book-cart="${book.id}" ${paying ? "disabled" : ""}><span aria-hidden="true">📚</span><strong>${book.ja}</strong><b>×${item.quantity}</b><em>¥${book.price * item.quantity}</em></button>`; }).join("")}</div><footer><button class="delete-cart-item" data-book-delete ${!selected || paying ? "disabled" : ""}>削除</button><strong>合計 ¥${total()}</strong></footer></section>`;
    let body;
    if (stage === "complete") body = say("ありがとうございました。またお越しくださいませ。") + '<p>お支払いが完了しました。本をバッグに入れました。</p><button class="secondary-button" data-book-close>ありがとうございます。</button>';
    else if (stage === "full") body = say("バッグに空きがありません。本を減らすか、バッグに空きを作ってください。") + '<button class="secondary-button" data-book-review>商品を見直します。</button>';
    else if (stage === "payment") body = say("お支払い方法はいかがなさいますか？") + `<div class="market-payment-options">${[["cash", "¥", "現金"], ["card", "▰", "カード"], ["mobile", "▣", "スマホ決済"]].map(([id, icon, label]) => `<button data-book-pay="${id}" ${paying ? "disabled" : ""}><span>${icon}</span><strong>${label}</strong></button>`).join("")}</div>${paying ? '<p role="status">お支払い中…</p>' : ""}`;
    else body = say("こちらの本でよろしいですか？") + `<div class="checkout-actions"><button class="primary-button" data-book-checkout>はい、お会計をお願いします。</button><button class="secondary-button" data-book-close>もう少し見てみます。</button></div>`;
    content.innerHTML = `<div class="market-checkout-layout">${items}<section class="market-checkout-dialogue">${body}</section></div>`;
  }
  function openCounter() { stage = "question"; selected = null; renderCounter(); }
  function reserve() {
    if (stage !== "confirm" || !selected) return;
    if (count() >= 10) { showToast("買い物かごには10冊まで入れられます。"); return; }
    const item = cart.find((entry) => entry.productId === selected);
    if (item) item.quantity++; else cart.push({ productId: selected, quantity: 1 });
    showToast(`「${venueProductById(selected).ja}」を選びました。レジでお会計をお願いします。`);
    selected = null; stage = "question"; close();
  }
  function handleClick(event, zone) {
    if (paying) return true;
    const button = event.target.closest("button"); if (!button) return false;
    const data = button.dataset;
    if (data.bookSelect) {
      selected = data.bookSelect; stage = "confirm"; const book = venueProductById(selected);
      content.innerHTML = `<section class="venue-dialogue concierge-dialogue">${say("こちらの本をかごに入れますか？")}<div class="book-selected">${cover(book, zone.color)}<strong>${book.ja}　¥${book.price}</strong></div><div class="checkout-actions"><button class="primary-button" data-book-take><kbd>Space</kbd><span>購入する</span></button><button class="secondary-button" data-book-cancel>キャンセル</button></div><p>お会計はレジでお願いします。</p></section>`;
      content.parentElement.scrollTop = 0;
    } else if ("bookTake" in data) reserve();
    else if ("bookCancel" in data) { selected = null; renderShelf(zone); }
    else if (data.bookCart) { selected = data.bookCart; renderCounter(); }
    else if ("bookDelete" in data) { cart = cart.filter((item) => item.productId !== selected); selected = null; stage = "question"; renderCounter(); }
    else if ("bookCheckout" in data) { stage = inventory.canAdd(cart) ? "payment" : "full"; renderCounter(); }
    else if ("bookReview" in data) { stage = "question"; renderCounter(); }
    else if ("bookClose" in data) close();
    else if (data.bookPay && stage === "payment" && cart.length) {
      if (!playerState.afford(total())) return true;
      if (!inventory.canAdd(cart)) { stage = "full"; renderCounter(); return true; }
      paying = true; renderCounter();
      setTimeout(() => {
        const success = inventory.addPurchased(cart); paying = false;
        if (success) { cart = []; selected = null; stage = "complete"; playerState.reward("bookstore:checkout", 20); showToast("お支払いが完了しました。"); } else stage = "full";
        renderCounter();
      }, 900);
    } else return false;
    return true;
  }
  return { renderShelf, openCounter, handleClick, reserve, isConfirm: () => stage === "confirm", hasUnpaid: () => cart.length > 0, isPaying: () => paying };
}
