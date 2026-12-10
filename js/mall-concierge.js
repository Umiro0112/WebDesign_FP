// Dialogue-only simulation. No real passport or payment data is collected.
import { playerState } from "./player-state.js?v=comfort-76";
import {activeLanguage} from './locale-core.js?v=neighbors-88';
import {initializeLocalizedConcierge} from './locale-concierge.js?v=neighbors-88';
export function initializeMallConcierge({ overlay, content, getPurchases }) {
  const localized=initializeLocalizedConcierge({overlay,content,getPurchases});
  let state = "welcome", tokens = [], feedback = "", receipt = null;
  const line = (text) => `<h2 class="dialogue-primary" lang="ja">${text}</h2>`;
  const button = (id, text) => `<button class="secondary-button" type="button" data-concierge="${id}">${text}</button>`;
  const choices = (...items) => `<div class="concierge-choices">${items.join("")}</div>`;
  const close = () => button("close", "ありがとうございます。");
  const build = (parts, hint) => `<p class="concierge-hint">${hint}</p><div class="practice-built-line">${tokens.map((index) => `<button type="button" data-concierge-remove="${index}">${parts[index]}</button>`).join("") || "…"}</div><div class="practice-token-bank">${parts.map((part, index) => tokens.includes(index) ? "" : `<button type="button" data-concierge-token="${index}">${part}</button>`).join("")}</div>${button("check", "これで伝える")}`;
  const fitParts = ["いいですか？", "これを", "試着しても"];
  const receiptParts = ["お願いします。", "免税手続きを"];
  function render() {
    let body = "";
    if (state === "welcome") body = line("何をお探しですか？") + choices(button("fashion", "服を買いたいです。"), button("gifts", "お土産を買いたいです。"), button("lifestyle", "生活用品や雑貨を買いたいです。"), ...(getPurchases().length ? [button("services", "購入した商品の包装・免税について相談したいです。")] : []));
    if (state === "fashion") body = line("西側にございます。") + `<p>ファッションのお店は、入口から見て左手です。</p>` + button("fit", "試着について聞く");
    if (state === "gifts") body = line("お土産のお店は、正面にございます。") + close();
    if (state === "lifestyle") body = line("生活用品・雑貨のお店は、東側にございます。") + close();
    if (state === "fit") body = line("ほかにご質問はございますか？") + build(fitParts, "May I try this on?");
    if (state === "fit-done") body = line("はい、もちろんです。") + `<p>お洋服を選んだら、まず売り場の店員にお声がけください。お化粧がお洋服につかないよう、試着用のフェイスカバーを先に着けていただく場合がございます。</p>` + close();
    if (state === "services") body = line("購入された商品は贈り物ですか？包装や免税のご相談を承ります。") + choices(button("wrap", "贈り物なので、包装をお願いします。"), button("tax", "包装は不要です。免税について聞きたいです。"), button("close", "どちらも必要ありません。"));
    if (state === "wrap") body = line("どの商品をお包みしましょうか？") + choices(...getPurchases().map((entry, index) => button(`receipt-${index}`, `${entry.name}　${entry.wrapped ? "包装済み" : "包装をお願いする"}`)));
    if (state === "wrapped") body = line("かしこまりました。お包みしました。免税のお手続きもご希望ですか？") + choices(button("tax", "はい、免税について教えてください。"), button("close", "いいえ、大丈夫です。"));
    if (state === "tax") body = line("免税の対象となるか確認いたします。日本には短期滞在でいらっしゃいましたか？") + choices(button("passport", "はい、観光で来ました。"), button("resident", "いいえ、日本に住んでいます。"));
    if (state === "resident") body = line("今回は短期滞在の旅行者向けのお手続きです。居住者の方は、この練習の対象にはなりません。") + close();
    if (state === "passport") body = line("パスポートの原本を拝見できますか？") + choices(button("receipts", "はい、こちらです。"), button("no-passport", "ホテルに置いてきました。"));
    if (state === "no-passport") body = line("この窓口では、パスポートの原本と購入品、レシートをお持ちになってからお手続きください。") + close();
    if (state === "receipts") body = line("購入された商品とレシートもお見せください。") + build(receiptParts, "免税手続きをお願いする表現を組み立ててください。");
    if (state === "amount") {
      const totals = {};
      getPurchases().forEach((entry) => { totals[entry.store] = (totals[entry.store] || 0) + entry.price; });
      const eligible = Object.values(totals).some((amount) => Math.round(amount / 1.1) >= 5000);
      body = line(eligible ? "お買い上げ金額を確認しました。免税対象の金額に達しているお店がございます。" : "同じお店で同じ日に、税抜5,000円以上の購入が必要です。今回は対象金額に達していません。") + `<p>このモールでは各店舗で手続きします。別のお店のお買い物は合算していません。価格は税込です。</p>` + (eligible ? button("departure", "わかりました。出国時の手続きも教えてください。") : close());
    }
    if (state === "departure") body = line("購入日から何日後に出国するご予定ですか？") + `<form data-concierge-form><label>日数<input name="days" type="text" inputmode="numeric" autocomplete="off" placeholder="例：7" required></label><button class="primary-button" type="submit">伝える</button></form>`;
    if (state === "late") body = line("出国時の税関確認は購入日から90日以内に必要です。今回はこの条件を満たしません。") + close();
    if (state === "customs") body = line("出国時の確認は、いつ行いますか？") + choices(button("finish", "購入品とパスポートを持って、荷物を預ける前に税関で確認を受けます。"), button("wrong", "荷物を預けてから、商品を持たずに確認を受けます。"), button("wrong", "この案内所で、今すぐ返金してもらいます。"));
    if (state === "finish") body = line("はい、そのとおりです。") + `<p>まず購入店でパスポートとレシートを提示し、お手続きください。店頭では税込でお支払いいただき、出国時に購入品の持ち出しが税関で確認された後、ご案内された方法で消費税相当額が返金されます。購入日から90日以内に、購入品をすべてお持ちのうえ、荷物を預ける前に確認を受けてください。</p><p>この会話は手続きの練習です。返金は発生しません。</p>` + close();
    content.innerHTML = `<section class="venue-dialogue mall-dialogue concierge-dialogue">${body}${feedback ? `<p role="status" class="concierge-feedback">${feedback}</p>` : ""}</section>`;
  }
  content.addEventListener("click", (event) => {
    const token = event.target.closest("[data-concierge-token]"), remove = event.target.closest("[data-concierge-remove]"), action = event.target.closest("[data-concierge]");
    if (token) { tokens.push(Number(token.dataset.conciergeToken)); feedback = ""; render(); return; }
    if (remove) { tokens = tokens.filter((index) => index !== Number(remove.dataset.conciergeRemove)); render(); return; }
    if (!action) return;
    const next = action.dataset.concierge; feedback = "";
    if (next === "close") { if (state !== "welcome") playerState.reward(`mall:concierge:${state}`, state === "finish" ? 40 : 10); overlay.hidden = true; return; }
    if (next === "wrong") { feedback = "購入品の確認が必要です。荷物を預ける前に、もう一度お考えください。"; render(); return; }
    if (next === "check") {
      const expected = state === "fit" ? "これを試着してもいいですか？" : "免税手続きをお願いします。";
      const parts = state === "fit" ? fitParts : receiptParts;
      if (tokens.map((index) => parts[index]).join("") !== expected) { feedback = "すみません、もう一度お願いします。"; render(); return; }
      state = state === "fit" ? "fit-done" : "amount";
    } else if (next.startsWith("receipt-")) {
      receipt = getPurchases()[Number(next.slice(8))]; if (!receipt) return;
      receipt.wrapped = true; state = "wrapped";
    } else { state = next; tokens = []; }
    render();
  });
  content.addEventListener("submit", (event) => {
    if (!event.target.matches("[data-concierge-form]")) return;
    event.preventDefault();
    const value = String(new FormData(event.target).get("days")).normalize("NFKC").trim();
    if (!/^\d+$/.test(value) || Number(value) < 1) { feedback = "1以上の日数を数字で入力してください。"; render(); return; }
    state = Number(value) <= 90 ? "customs" : "late"; feedback = ""; render();
  });
  return { open() { if(activeLanguage()!=='Japanese'){localized.open();return;} state = "welcome"; tokens = []; feedback = ""; receipt = null; overlay.hidden = false; render(); } };
}
