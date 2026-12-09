import { sceneTime as performance, sceneTimeout as setTimeout, clearSceneTimeout as clearTimeout, sceneFrame as requestAnimationFrame } from "./scene-time.js?v=pause-18";
import { interiorSpawn } from "./interior-spawn.js?v=side-doors-8";
import { karaokeReceptionQuiz } from "./karaoke-reception.js?v=l10n-28";
import { playerState } from "./player-state.js?v=pause-18";
import { gamePrice } from "./game-prices.js?v=pause-18";

const MOVE_SPEED = 235;
const MOVE_KEYS = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
const VECTORS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const songs = [
  { id: "sakura", ja: "桜の帰り道", en: "The Road Home in Spring", genre: "J-Pop", level: "Easy", x: 12, y: 18, w: 19, h: 23 },
  { id: "midnight", ja: "真夜中のギター", en: "Midnight Guitar", genre: "Rock", level: "Hard", x: 32, y: 18, w: 19, h: 23 },
  { id: "sunset", ja: "夕焼けメロディー", en: "Sunset Melody", genre: "Ballad", level: "Easy", x: 52, y: 18, w: 19, h: 23 },
  { id: "starlight", ja: "星空ランナー", en: "Starlight Runner", genre: "Anime", level: "Medium", x: 72, y: 18, w: 19, h: 23 },
  { id: "bay", ja: "ベイサイド・ナイト", en: "Bayside Night", genre: "City Pop", level: "Medium", x: 12, y: 43, w: 19, h: 23 },
  { id: "green", ja: "緑の風", en: "Green Wind", genre: "Folk", level: "Easy", x: 32, y: 43, w: 19, h: 23 },
  { id: "dance", ja: "踊ろう、今夜", en: "Dance Tonight", genre: "Dance", level: "Medium", x: 52, y: 43, w: 19, h: 23 },
  { id: "autumn", ja: "秋の手紙", en: "Autumn Letter", genre: "Enka", level: "Hard", x: 72, y: 43, w: 19, h: 23 },
  { id: "blue", ja: "青いサックス", en: "Blue Saxophone", genre: "Jazz", level: "Hard", x: 12, y: 68, w: 19, h: 23 },
  { id: "stage", ja: "ステージの光", en: "Stage Lights", genre: "Pop", level: "Medium", x: 32, y: 68, w: 19, h: 23 },
  { id: "rain", ja: "雨音カフェ", en: "Rainy Café", genre: "Ballad", level: "Easy", x: 52, y: 68, w: 19, h: 23 },
  { id: "beat", ja: "ドラム・ビート", en: "Drum Beat", genre: "Rock", level: "Hard", x: 72, y: 68, w: 19, h: 23 },
];
const payments = [{ id: "cash", icon: "¥", ja: "現金", en: "Cash" }, { id: "card", icon: "▰", ja: "カード", en: "Card" }, { id: "mobile", icon: "▣", ja: "スマホ決済", en: "Mobile Payment" }];

export function initializeKaraoke(app, { inventory }) {
  const scene = app.querySelector('[data-scene="karaoke"]');
  const room = app.querySelector("[data-karaoke-room]");
  const reception = app.querySelector("[data-karaoke-reception]");
  const privateRoom = app.querySelector("[data-karaoke-private]");
  const player = app.querySelector("[data-karaoke-player]");
  const desk = app.querySelector(".karaoke-desk");
  const deskAction = app.querySelector("[data-karaoke-desk-action]");
  const door = app.querySelector("[data-karaoke-door]");
  const doorAction = app.querySelector("[data-karaoke-door-action]");
  const tablet = app.querySelector("[data-karaoke-tablet]");
  const tabletAction = app.querySelector("[data-karaoke-tablet-action]");
  const mic = app.querySelector("[data-karaoke-mic]");
  const micAction = app.querySelector("[data-karaoke-mic-action]");
  const singProgressEl = app.querySelector("[data-karaoke-sing-progress]");
  const tvTitle = app.querySelector("[data-karaoke-tv-title]");
  const tvSubtitle = app.querySelector("[data-karaoke-tv-subtitle]");
  const songProgressEl = app.querySelector("[data-karaoke-song-progress]");
  const roomExit = app.querySelector("[data-karaoke-room-exit]");
  const roomExitAction = app.querySelector("[data-karaoke-room-exit-action]");
  const holdState = app.querySelector("[data-karaoke-hold-state]");
  const singRing = singProgressEl.parentElement;
  const overlay = app.querySelector("[data-karaoke-overlay]");
  const modalContent = app.querySelector("[data-karaoke-modal-content]");
  const toast = app.querySelector("[data-karaoke-toast]");
  const pressed = new Set();
  let position = { x: 0, y: 0 }, roomSize = { width: 0, height: 0 }, mode = "reception", stage = "party";
  let party = 1, duration = 60, plan = "drink", checkedIn = false, paying = false, nearDesk = false, nearDoor = false, nearTablet = false, nearMic = false;
  let selectedSong = null, currentSong = null, singing = false, singProgress = 0, nearRoomExit = false, previousTime = performance.now(), toastTimer;
  if (!scene) return { start() {}, closeOverlay() { return false; } };
  const quiz = karaokeReceptionQuiz({ content: modalContent, getStage: () => stage, getPlan: () => plan, advance: (value) => { if (stage === "party") { party = value; stage = "duration"; } else if (stage === "duration") { duration = value; stage = "plan"; } else stage = "confirm"; renderReceptionDialogue(); } });

  function line(ja, en) { return `<div class="conversation-line"><h2 class="dialogue-primary" lang="ja">${ja}</h2><p class="dialogue-translation" lang="en">${en}</p></div>`; }
  function isActive() { return !scene.hidden; }
  function canMove() { return isActive() && overlay.hidden && !inventory.isOpen(); }
  function showToast(message) { clearTimeout(toastTimer); toast.textContent = message; toast.hidden = false; toastTimer = setTimeout(() => { toast.hidden = true; }, 1800); }
  function renderPlayer() { player.style.setProperty("--karaoke-player-x", `${position.x}px`); player.style.setProperty("--karaoke-player-y", `${position.y}px`); }
  function distanceTo(element) { const x = Math.max(element.offsetLeft, Math.min(position.x, element.offsetLeft + element.offsetWidth)); const y = Math.max(element.offsetTop, Math.min(position.y, element.offsetTop + element.offsetHeight)); return Math.hypot(position.x - x, position.y - y); }
  function placeAtEntrance() { roomSize = { width: room.clientWidth, height: room.clientHeight }; position = interiorSpawn(room); renderPlayer(); updateNearby(); }
  function isBlocked(next) {
    const halfX = 18, halfY = 25;
    if (next.x - halfX < 8 || next.x + halfX > room.clientWidth - 8 || next.y - halfY < 8 || next.y + halfY > room.clientHeight - 8) return true;
    if (mode !== "reception") return false;
    return [desk, door].some((element) => { const x = element.offsetLeft, y = element.offsetTop; return next.x + halfX > x && next.x - halfX < x + element.offsetWidth && next.y + halfY > y && next.y - halfY < y + element.offsetHeight; });
  }
  function moveBy(dx, dy) {
    if (!canMove()) return;
    const nextX = { x: position.x + dx, y: position.y }, nextY = { x: position.x, y: position.y + dy };
    if (dx && !isBlocked(nextX)) position.x = nextX.x;
    if (dy) { nextY.x = position.x; if (!isBlocked(nextY)) position.y = nextY.y; }
    renderPlayer(); updateNearby();
  }
  function updateNearby() {
    nearDesk = mode === "reception" && distanceTo(desk) < 85;
    nearDoor = mode === "reception" && distanceTo(door) < 70;
    nearTablet = mode === "private" && distanceTo(tablet) < 70;
    nearMic = mode === "private" && distanceTo(mic) < 70;
    nearRoomExit = mode === "private" && distanceTo(roomExit) < 90;
    roomExitAction.hidden = !nearRoomExit;
    if (nearRoomExit) { roomExitAction.style.left = `${position.x}px`; roomExitAction.style.top = `${position.y - 30}px`; }
    deskAction.hidden = !nearDesk; doorAction.hidden = !(nearDoor && checkedIn); tabletAction.hidden = !nearTablet; micAction.hidden = !(nearMic && currentSong);
  }
  function total() { return gamePrice(party * (duration / 30 * 500 + (plan === "drink" ? 800 : 500)), "karaoke"); }

  function renderReceptionDialogue() {
    if (["party", "duration", "phrase"].includes(stage)) { quiz.render(); return; }
    let body = "";
    if (stage === "plan") body = `${line("ドリンクはいかがなさいますか？", "")}<div class="karaoke-plan-grid"><button type="button" data-karaoke-plan="one"><strong>ワンドリンク</strong><span>お一人様 ◈25</span></button><button type="button" data-karaoke-plan="drink"><strong>ドリンクバー</strong><span>お一人様 ◈40</span></button></div>`;
    else if (stage === "confirm") body = `${line("こちらの内容でよろしいですか？", "")}<article class="karaoke-booking"><span>${party}名様</span><span>${duration}分</span><span>${plan === "drink" ? "ドリンクバー" : "ワンドリンク"}</span><b>¥${total().toLocaleString("en-US")}</b></article><div class="checkout-actions"><button class="primary-button" type="button" data-karaoke-confirm>はい、お願いします。</button><button class="secondary-button" type="button" data-karaoke-change>変更したいです。</button></div>`;
    else if (stage === "payment") body = `${line("お支払い方法はいかがなさいますか？", "How would you like to pay?")}<div class="market-payment-options">${payments.map((item) => `<button type="button" data-karaoke-payment="${item.id}" ${paying ? "disabled" : ""}><span>${item.icon}</span><strong>${item.ja}</strong><small>${item.en}</small></button>`).join("")}</div>${paying ? '<div class="payment-pending">•••</div>' : ""}`;
    else body = `${line("3番のお部屋をご利用ください。", "")}<div class="karaoke-key">3</div><p class="karaoke-direction">左側の扉からお入りください。</p><button class="primary-button" type="button" data-karaoke-done>わかりました。</button>`;
    modalContent.innerHTML = `<section class="venue-dialogue karaoke-dialogue">${body}</section>`;
  }
  function openDesk() { if (!nearDesk || mode !== "reception" || paying) return; overlay.hidden = false; renderReceptionDialogue(); pressed.clear(); }
  function pay() { if (paying || stage !== "payment" || !playerState.spend(total())) return; paying = true; renderReceptionDialogue(); setTimeout(() => { paying = false; checkedIn = true; stage = "complete"; playerState.reward("karaoke:booking", 40); renderReceptionDialogue(); updateNearby(); }, 900); }

  function renderSongCatalog() {
    modalContent.innerHTML = `<div class="karaoke-catalog"><section class="karaoke-song-list">${songs.map((song) => `<button type="button" class="karaoke-song-card${selectedSong?.id === song.id ? " is-selected" : ""}" data-karaoke-song="${song.id}"><span aria-hidden="true">♫</span><strong>${song.ja}</strong></button>`).join("")}</section><aside class="karaoke-song-detail">${selectedSong ? `<span>♫</span><h2 lang="ja">${selectedSong.ja}</h2><button class="primary-button" type="button" data-karaoke-reserve>この曲を歌う</button>` : '<span class="selection-cue">＋</span>'}</aside></div>`;
  }
  function openCatalog() { selectedSong = null; singing = false; overlay.hidden = false; pressed.clear(); renderSongCatalog(); }
  function reserveSong() {
    if (!selectedSong) return;
    currentSong = selectedSong; selectedSong = null; singProgress = 0; singing = false; overlay.hidden = true;
    tvTitle.textContent = currentSong.ja; tvSubtitle.textContent = "マイクの前で長押し"; updateProgress();
    showToast("マイクの前で長押しすると歌えます。"); updateNearby();
  }
  function finishSong() {
    playerState.change(0, 22);
    singing = false; pressed.clear(); const score = 84 + Math.floor(Math.random() * 12); songProgressEl.style.width = "100%";
    tvSubtitle.textContent = "歌い終わりました。"; holdState.hidden = true;
    modalContent.innerHTML = `<section class="venue-dialogue karaoke-dialogue">${line("おつかれさまでした！", "Great performance!")}<div class="karaoke-score"><span>SCORE</span><strong>${score}</strong></div><div class="checkout-actions"><button class="primary-button" type="button" data-karaoke-another>もう一曲 <small>Choose another</small></button><button class="secondary-button" type="button" data-karaoke-finish>終了する <small>Finish</small></button></div></section>`;
    overlay.hidden = false; currentSong = null; micAction.hidden = true;
  }
  function enterPrivateRoom() {
    if (!nearDoor || !checkedIn) return;
    mode = "private"; pressed.clear(); room.classList.remove("is-reception"); room.classList.add("is-private"); reception.hidden = true; privateRoom.hidden = false; overlay.hidden = true; position = { x: room.clientWidth - 80, y: room.clientHeight * .75 }; roomSize = { width:room.clientWidth, height:room.clientHeight }; renderPlayer(); updateNearby();
  }
  function returnToReception() {
    mode = "reception"; pressed.clear(); room.classList.add("is-reception"); room.classList.remove("is-private"); reception.hidden = false; privateRoom.hidden = true; currentSong = null; singing = false; singProgress = 0; overlay.hidden = true; tvTitle.textContent = "曲を選んでください"; tvSubtitle.textContent = ""; position = { x:door.offsetLeft + door.offsetWidth / 2, y:door.offsetTop + door.offsetHeight + 45 }; renderPlayer(); updateNearby();
  }
  function closeOverlay() { if (overlay.hidden) return false; if (paying) return true; overlay.hidden = true; singing = false; return true; }
  function interact() {
    if (!overlay.hidden) { closeOverlay(); return; }
    if (mode === "reception") { if (nearDoor && checkedIn) enterPrivateRoom(); else if (nearDesk) openDesk(); }
    else if (nearRoomExit) returnToReception();
    else if (nearTablet) openCatalog();
  }
  function updateProgress() {
    const percent = Math.round(singProgress * 100);
    songProgressEl.style.width = `${singProgress * 100}%`;
    songProgressEl.parentElement.setAttribute("aria-valuenow", String(percent));
    singRing.style.setProperty("--sing-progress", `${singProgress * 360}deg`);
    holdState.hidden = !currentSong;
    holdState.textContent = `${singing ? "歌唱中" : "一時停止"} ${percent}%`;
  }
  function loop(time) {
    const elapsed = Math.min((time - previousTime) / 1000 || 0, .04); previousTime = time;
    if (canMove() && pressed.size) { const vector = [...pressed].reduce((sum, d) => ({ x: sum.x + VECTORS[d].x, y: sum.y + VECTORS[d].y }), { x: 0, y: 0 }); const length = Math.hypot(vector.x, vector.y) || 1; moveBy(vector.x / length * MOVE_SPEED * elapsed, vector.y / length * MOVE_SPEED * elapsed); }
    if (mode === "private" && currentSong) {
      if (!canMove() || !nearMic || document.hidden) singing = false;
      if (singing) singProgress = Math.min(1, singProgress + elapsed / 8);
      updateProgress(); if (singProgress >= 1) finishSong();
    }
    requestAnimationFrame(loop);
  }
  function beginMove(direction, immediate = false) { if (!VECTORS[direction] || !canMove()) return; if (immediate && !pressed.has(direction)) moveBy(VECTORS[direction].x * 11, VECTORS[direction].y * 11); pressed.add(direction); }
  function stopMove(direction) { pressed.delete(direction); }

  modalContent.addEventListener("click", (event) => {
    if (paying || quiz.click(event)) return;
    const planButton = event.target.closest("[data-karaoke-plan]"), paymentButton = event.target.closest("[data-karaoke-payment]"), songButton = event.target.closest("[data-karaoke-song]");
    if (planButton) { plan = planButton.dataset.karaokePlan; stage = "phrase"; renderReceptionDialogue(); }
    else if (event.target.closest("[data-karaoke-change]")) { stage = "party"; renderReceptionDialogue(); }
    else if (event.target.closest("[data-karaoke-confirm]")) { stage = "payment"; renderReceptionDialogue(); }
    else if (paymentButton) pay();
    else if (event.target.closest("[data-karaoke-done]")) { closeOverlay(); showToast("3号室に向かってください"); }
    else if (songButton) { selectedSong = songs.find((song) => song.id === songButton.dataset.karaokeSong); renderSongCatalog(); }
    else if (event.target.closest("[data-karaoke-reserve]")) reserveSong();
    else if (event.target.closest("[data-karaoke-another]")) { overlay.hidden = true; openCatalog(); }
    else if (event.target.closest("[data-karaoke-finish]")) { overlay.hidden = true; holdState.hidden = true; tvTitle.textContent = "おつかれさまでした"; tvSubtitle.textContent = "右側の扉から受付へお戻りください。"; }
  });
  deskAction.addEventListener("click", openDesk); doorAction.addEventListener("click", enterPrivateRoom); tablet.addEventListener("click", () => nearTablet && openCatalog()); app.querySelector("[data-karaoke-close]").addEventListener("click", closeOverlay); roomExitAction.addEventListener("click", () => nearRoomExit && returnToReception());
  micAction.addEventListener("pointerdown", (event) => { if (!nearMic || !currentSong || !canMove()) return; event.preventDefault(); pressed.clear(); singing = true; micAction.setPointerCapture?.(event.pointerId); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((type) => micAction.addEventListener(type, () => { singing = false; }));
  overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(); });
  document.addEventListener("keydown", (event) => {
    if (!isActive() || app.dataset.inventoryOpen || event.target.matches("input, textarea, select")) return;
    const direction = MOVE_KEYS[event.key]; if (direction) { event.preventDefault(); beginMove(direction, true); return; }
    if (event.code === "Space" && !event.repeat) { event.preventDefault(); if (mode === "private" && nearMic && currentSong && canMove()) { pressed.clear(); singing = true; } else interact(); }
  });
  document.addEventListener("keyup", (event) => { const direction = MOVE_KEYS[event.key]; if (direction) stopMove(direction); if (event.code === "Space") singing = false; });
  app.querySelectorAll("[data-karaoke-direction]").forEach((button) => { const direction = button.dataset.karaokeDirection; button.addEventListener("pointerdown", (event) => { event.preventDefault(); beginMove(direction, true); button.setPointerCapture?.(event.pointerId); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => button.addEventListener(name, () => stopMove(direction))); });
  window.addEventListener("blur", () => { pressed.clear(); singing = false; });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { pressed.clear(); singing = false; } });
  window.addEventListener("resize", () => { if (!roomSize.width) return; const next = { width: room.clientWidth, height: room.clientHeight }; position.x *= next.width / roomSize.width; position.y *= next.height / roomSize.height; roomSize = next; renderPlayer(); updateNearby(); });
  function start() { mode = "reception"; stage = checkedIn ? "complete" : "party"; room.className = "karaoke-room is-reception"; reception.hidden = false; privateRoom.hidden = true; closeOverlay(); requestAnimationFrame(placeAtEntrance); }
  requestAnimationFrame(loop);
  return { start, closeOverlay, requestExit: () => { if (mode === "private") { returnToReception(); return false; } return !paying; } };
}
