import { dialoguePracticeData } from "./dialogue-practice-data.js?v=20261203-8";
import { readSavedPhrases, savePhrase } from "./lesson.js?v=neighbors-88";
import { playerState } from "./player-state.js?v=comfort-76";
import {localizedPractice} from './locale-practice.js?v=neighbors-88';
import {localeCodes,normalizeReply,L} from './locale-core.js?v=neighbors-88';
import {guestNameReply} from './locale-answers.js?v=neighbors-88';

const retryLine = { ja: "すみません、もう一度お願いします。", en: "Sorry, one more time, please." };

function normalize(value) {
  return normalizeReply(value);
}

function editDistance(first, second) {
  const a = [...first], b = [...second];
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
}

function lineMarkup(value, className = "") {
  return `<div class="practice-line ${className}"><h2 lang="ja">${value.ja}</h2></div>`;
}

export function initializeDialoguePractice(app, { getLanguage, onSaved }) {
  const overlay = app.querySelector("[data-practice-overlay]");
  const content = app.querySelector("[data-practice-content]");
  const launcher = app.querySelector("[data-practice-launcher]");
  const closeButton = app.querySelector("[data-practice-close]");
  let venueId = null;
  let config = null;
  let stepIndex = -1;
  let selectedBranch = null;
  let selectedChoice = null;
  let builtTokens = [];
  let solved = false;
  let response = null;
  let activePhrase = null;
  let inputAttempts=0;

  if (!overlay || !content || !launcher) return { start() {}, prepare() {}, open() {}, close() { return false; }, leave() {}, isOpen() { return false; } };

  function language() { return getLanguage?.() || 'Japanese'; }
  function canPractice() { return Boolean(localeCodes[language()]); }
  function isOpen() { return !overlay.hidden; }
  function isSaved() { return activePhrase && readSavedPhrases().some((item) => item.language === language() && item.phrase === activePhrase.phrase); }
  function progress() { return `${Math.max(1, stepIndex + 2)} / ${config.steps.length + 1}`; }
  function responseMarkup() { return response ? `<div class="practice-response ${solved ? "is-correct" : "is-retry"}">${lineMarkup(response)}</div>` : ""; }
  function actionsMarkup() {
    if (!solved) return "";
    return `<div class="practice-actions"><button class="practice-keep${isSaved() ? " is-saved" : ""}" type="button" data-practice-save ${isSaved() ? "disabled" : ""}><strong>${isSaved() ? "保存済み" : "覚えておく"}</strong></button><button class="primary-button" type="button" data-practice-next><span>${stepIndex === config.steps.length - 1 ? "会話を終える" : "続ける"}</span></button></div>`;
  }
  function shell(body) {
    content.innerHTML = `<header class="practice-header"><div><p>${config.name}</p><span>${progress()}</span></div><i style="--practice-progress:${((stepIndex + 2) / (config.steps.length + 1)) * 100}%"></i></header>${body}`;
  }

  function renderBranch() {
    const branch = config.branch;
    const chosen = branch.options.find((item) => item.id === selectedBranch);
    shell(`<section class="practice-conversation">${lineMarkup(branch.prompt, "is-staff")}${chosen ? `${lineMarkup(chosen, "is-player")}${lineMarkup(chosen.reply, "is-staff")}` : `<div class="practice-choice-grid">${branch.options.map((item) => `<button type="button" data-practice-branch="${item.id}"><strong lang="ja">${item.ja}</strong></button>`).join("")}</div>`}${chosen ? actionsMarkup() : ""}</section>`);
  }

  function choiceMarkup(step) {
    return `<div class="practice-choice-grid">${step.options.map((item, index) => `<button class="${selectedChoice === index ? solved ? "is-correct" : "is-wrong" : ""}" type="button" data-practice-choice="${index}" ${solved ? "disabled" : ""}><strong lang="ja">${item.ja}</strong></button>`).join("")}</div>`;
  }
  function buildMarkup(step) {
    const remaining = step.tokens.map((token, index) => ({ token, index })).filter(({ index }) => !builtTokens.includes(index));
    return `<div class="practice-build"><div class="practice-built-line" lang="ja">${builtTokens.map((index) => `<button type="button" data-practice-remove-token="${index}">${step.tokens[index]}</button>`).join("") || "…"}</div><div class="practice-token-bank">${remaining.map(({ token, index }) => `<button type="button" data-practice-token="${index}">${token}</button>`).join("")}</div><div class="practice-build-actions"><button type="button" data-practice-reset aria-label="Reset sentence">↺</button><button type="button" data-practice-check aria-label="Send reply">→</button></div></div>`;
  }
  function inputMarkup() {
    return `<form class="practice-input" data-practice-form><input name="answer" lang="ja" autocomplete="off" placeholder="…" aria-label="Your reply in Japanese" required><button type="submit" aria-label="Send reply">→</button></form>`;
  }
  function renderStep() {
    const step = config.steps[stepIndex];
    const interaction = step.type === "choice" ? choiceMarkup(step) : step.type === "build" ? buildMarkup(step) : inputMarkup(step);
    shell(`<section class="practice-conversation">${lineMarkup(step.staff, "is-staff")}${interaction}${responseMarkup()}${actionsMarkup()}</section>`);
    if (step.type === "input" && !solved) content.querySelector("input")?.focus();
  }
  function renderComplete() {
    playerState.reward(`practice:${venueId}`, 40);
    shell(`<section class="practice-conversation practice-complete">${lineMarkup({ ja: "ありがとうございました。よく伝わりました。", en: "" }, "is-staff")}<div class="practice-actions"><button class="secondary-button" type="button" data-practice-restart><span>もう一度</span></button><button class="primary-button" type="button" data-practice-finish><span>閉じる</span></button></div></section>`);
  }

  function setSolved(phrase, meaning, nextResponse) {
    solved = true; response = nextResponse; activePhrase = { phrase, meaning };
  }
  function chooseBranch(id) {
    const choice = config.branch.options.find((item) => item.id === id); if (!choice) return;
    selectedBranch = id; setSolved(choice.ja, choice.en, choice.reply); renderBranch();
  }
  function chooseAnswer(index) {
    const step = config.steps[stepIndex]; selectedChoice = index;
    if (index === step.correct) setSolved(step.options[index].ja, step.meaning || step.options[index].en, step.reply);
    else { solved = false; response = retryLine; activePhrase = null; }
    renderStep();
  }
  function checkBuild() {
    const step = config.steps[stepIndex]; const value = builtTokens.map((index) => step.tokens[index]).join("");
    if (normalize(value) === normalize(step.answer)) setSolved(step.answer, step.meaning, step.reply);
    else { solved = false; response = retryLine; activePhrase = null; }
    renderStep();
  }
  function checkInput(value) {
    const step = config.steps[stepIndex]; const answer = normalize(value); const accepted = [step.answer, ...(step.accepted || [])].map(normalize);
    const correct = venueId==='hotel'&&language()!=='Japanese'?guestNameReply(value,language()).valid:accepted.some((candidate) => candidate === answer || (candidate.length >= 6 && editDistance(candidate, answer) <= 1));
    if (correct) { setSolved(step.answer, step.meaning, step.reply); renderStep(); }
    else { solved = false; inputAttempts++;response = inputAttempts>=2?{ja:L(retryLine.ja,language())+' '+step.answer,en:''}:retryLine; activePhrase = null; renderStep(); }
  }
  function saveCurrent() {
    if (!activePhrase) return;
    const phrases = savePhrase({ id: `${language()}-${activePhrase.phrase}`, language: language(), locale: localeCodes[language()], phrase: activePhrase.phrase, meaning: language()==='Japanese'?activePhrase.meaning:'', guide: config.name });
    onSaved?.(phrases); stepIndex < 0 ? renderBranch() : renderStep();
  }
  function advance() {
    if (!solved) return;
    if (stepIndex === config.steps.length - 1) { renderComplete(); return; }
    stepIndex += 1; inputAttempts=0;selectedChoice = null; builtTokens = []; solved = false; response = null; activePhrase = null; renderStep();
  }
  function reset() { stepIndex = -1; selectedBranch = null; selectedChoice = null; builtTokens = []; solved = false; response = null; activePhrase = null; renderBranch(); }
  function open() { if (!config || !canPractice()) return; overlay.hidden = false; app.dataset.practiceOpen = "true"; reset(); }
  function close() { if (overlay.hidden) return false; overlay.hidden = true; delete app.dataset.practiceOpen; return true; }
  function prepare(nextVenue) { venueId = nextVenue; config = localizedPractice(venueId,language()); launcher.hidden = true; close(); }
  function start(nextVenue) { prepare(nextVenue); open(); }
  function leave() { close(); launcher.hidden = true; config = null; venueId = null; }

  content.addEventListener("click", (event) => {
    const branch = event.target.closest("[data-practice-branch]"), choice = event.target.closest("[data-practice-choice]"), token = event.target.closest("[data-practice-token]"), remove = event.target.closest("[data-practice-remove-token]");
    if (branch) chooseBranch(branch.dataset.practiceBranch);
    else if (choice) chooseAnswer(Number(choice.dataset.practiceChoice));
    else if (token) { builtTokens.push(Number(token.dataset.practiceToken)); response = null; renderStep(); }
    else if (remove) { builtTokens = builtTokens.filter((index) => index !== Number(remove.dataset.practiceRemoveToken)); response = null; renderStep(); }
    else if (event.target.closest("[data-practice-reset]")) { builtTokens = []; response = null; renderStep(); }
    else if (event.target.closest("[data-practice-check]")) checkBuild();
    else if (event.target.closest("[data-practice-save]")) saveCurrent();
    else if (event.target.closest("[data-practice-next]")) advance();
    else if (event.target.closest("[data-practice-restart]")) reset();
    else if (event.target.closest("[data-practice-finish]")) close();
  });
  content.addEventListener("submit", (event) => { if (!event.target.matches("[data-practice-form]")) return; event.preventDefault(); checkInput(new FormData(event.target).get("answer")); });
  launcher.addEventListener("click", open); closeButton.addEventListener("click", close); overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });
  document.addEventListener("keydown", (event) => { if (!isOpen()||event.target.closest('[data-sentence-dock]')) return; if (event.key === "Escape") { event.preventDefault(); event.stopImmediatePropagation(); close(); return; } if (!event.target.matches("input, textarea")) event.stopImmediatePropagation(); }, true);

  return { start, prepare, open, close, leave, isOpen };
}
