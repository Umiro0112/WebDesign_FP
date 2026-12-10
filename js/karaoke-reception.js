import {activeLanguage,normalizeReply} from './locale-core.js?v=neighbors-88';
import {parseKaraokeReply,karaokeSentence} from './locale-answers.js?v=neighbors-88';
const normalize = (value) => String(value).normalize("NFKC").toLowerCase().replace(/[\s。、,.!?！？ー-]/g, "");
export function matchKaraokeAnswer(value, kind,language='Japanese') {
  if(language!=='Japanese')return parseKaraokeReply(value,kind,language);
  const text = normalize(value);
  const groups = kind === "party"
    ? [[1, ["1人", "一人", "ひとり", "1名", "一名", "いちめい", "hitori", "1"]], [2, ["2人", "二人", "ふたり", "2名", "二名", "にめい", "futari", "2"]], [3, ["3人", "三人", "さんにん", "3名", "三名", "さんめい", "sannin", "3"]], [4, ["4人", "四人", "よにん", "4名", "四名", "よんめい", "yonin", "4"]]]
    : [[30, ["30分", "三十分", "さんじゅっぷん", "さんじゅうふん", "半時間", "30分間", "30"]], [60, ["60分", "六十分", "1時間", "一時間", "いちじかん", "60分間", "1時間ほど", "1時間くらい", "1時間ぐらい", "60"]], [120, ["120分", "百二十分", "2時間", "二時間", "にじかん", "120分間", "2時間ほど", "2時間くらい", "2時間ぐらい", "120"]]];
  for (const [result, variants] of groups) {
    for (const variant of variants) {
      for (const prefix of ["", "はい", "じゃあ", "では"]) {
        for (const suffix of ["", "です", "で", "でお願いします", "お願いします", "をお願いします", "でおねがいします", "おねがいします", "にします", "にしたいです", "がいいです", "でお願いしたいです", "でお願いできますか", "利用したいです", "で利用したいです", "希望です", "を希望します", "desu", "deonegaishimasu"]) {
          if (text === normalize(prefix + variant + suffix)) return result;
        }
      }
    }
  }
  return null;
}

export function karaokeReceptionQuiz({ content, getStage, advance, getPlan,getLanguage=activeLanguage }) {
  let attempts = 0, built = [];
  const tokens = () => karaokeSentence(getLanguage(),getPlan()).tokens;
  function render() {
    attempts = 0; built = [];
    const stage = getStage();
    if (stage === "phrase") {
      content.innerHTML = `<section class="venue-dialogue karaoke-dialogue"><h2 class="dialogue-primary">ご希望のドリンクプランをお伝えください。</h2><div class="karaoke-sentence" data-karaoke-built aria-live="polite"></div><div class="practice-token-bank">${tokens().map((token, i) => `<button class="secondary-button" type="button" data-karaoke-token="${i}">${token}</button>`).join("")}</div><p data-karaoke-feedback role="status"></p><div class="checkout-actions"><button class="secondary-button" data-karaoke-undo>言い直す</button><button class="primary-button" data-karaoke-check>伝える</button></div></section>`;
    } else {
      content.innerHTML = `<section class="venue-dialogue karaoke-dialogue"><h2 class="dialogue-primary">${stage === "party" ? "何名様ですか？" : "ご利用時間はいかがなさいますか？"}</h2>${stage === "duration" ? '<p>30分・60分・120分からお選びいただけます。</p>' : ""}<form data-karaoke-answer-form><input aria-label="お返事" autocomplete="off" maxlength="80" data-karaoke-answer><button class="primary-button" type="submit">伝える</button></form><p data-karaoke-feedback role="status"></p></section>`;
    }
  }
  content.addEventListener("submit", (event) => {
    if (!event.target.matches("[data-karaoke-answer-form]")) return;
    event.preventDefault(); const input = content.querySelector("[data-karaoke-answer]");
    const value = matchKaraokeAnswer(input.value, getStage(),getLanguage());
    if (value) { advance(value); return; }
    attempts++; input.classList.add("is-error"); input.setAttribute("aria-invalid", "true");
    const examples={Japanese:['「一人です」「二名でお願いします」のようにお伝えください。','「一時間でお願いします」「30分です」のようにお伝えください。'],Spanish:['Por ejemplo: «Somos dos».','Por ejemplo: «Una hora, por favor».'],French:['Par exemple : «Nous sommes deux».','Par exemple : «Une heure, s’il vous plaît».'],German:['Zum Beispiel: „Wir sind zwei Personen.“','Zum Beispiel: „Eine Stunde, bitte.“'],Chinese:['例如：“我们两个人。”','例如：“订一个小时，谢谢。”']};
    content.querySelector("[data-karaoke-feedback]").textContent = attempts>=2?examples[getLanguage()][getStage()==='party'?0:1]:"すみません、もう一度お願いします。";
  });
  content.addEventListener("input", (event) => { if (event.target.matches("[data-karaoke-answer]")) { event.target.classList.remove("is-error"); event.target.removeAttribute("aria-invalid"); } });
  function click(event) {
    if (getStage() !== "phrase") return false;
    const button = event.target.closest("button"); if (!button) return false;
    if (button.dataset.karaokeToken !== undefined) { built.push(Number(button.dataset.karaokeToken)); button.disabled = true; }
    else if (button.hasAttribute("data-karaoke-undo")) { built = []; content.querySelectorAll("[data-karaoke-token]").forEach((item) => { item.disabled = false; }); }
    else if (button.hasAttribute("data-karaoke-check")) {
      if (normalizeReply(built.map((i) => tokens()[i]).join("")) === normalizeReply(karaokeSentence(getLanguage(),getPlan()).answer)) { advance(); return true; }
      attempts++; content.querySelector("[data-karaoke-feedback]").textContent = attempts >= 2 ? karaokeSentence(getLanguage(),getPlan()).answer : "すみません、もう一度お願いします。";
    } else return false;
    content.querySelector("[data-karaoke-built]").textContent = built.map((i) => tokens()[i]).join(['Japanese','Chinese'].includes(getLanguage())?'':' '); return true;
  }
  return { render, click };
}
