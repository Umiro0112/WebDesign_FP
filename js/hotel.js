import {initializeInteriorTap} from './interior-tap.js?v=mobile-70';
import { sceneTime as performance, sceneTimeout as setTimeout, clearSceneTimeout as clearTimeout, sceneFrame as requestAnimationFrame } from "./scene-time.js?v=pause-18";
import { interiorSpawn } from "./interior-spawn.js?v=side-doors-8";
import { playerState } from "./player-state.js?v=night-69";
import { gamePrice } from "./game-prices.js?v=pause-18";
import {sleepCopy,sleepOpacity,SLEEP_DURATION} from './hotel-sleep.js?v=sleep-22';
import {normalizeReply} from './locale-core.js?v=stay-36';
import {checkInSentence,guestNameReply,nameHints} from './locale-answers.js?v=stay-36';
import {travelText,travelDocumentArt} from './travel-items.js?v=stay-36';

const MOVE_SPEED = 188;
const MOVE_KEYS = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
const VECTORS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const payments = [{ id: "cash", icon: "¥", ja: "現金", en: "Cash" }, { id: "card", icon: "▰", ja: "カード", en: "Card" }, { id: "mobile", icon: "▣", ja: "スマホ決済", en: "Mobile Payment" }];
const roomRates = { single: { ja: "シングル", en: "Single", price: 9200 }, double: { ja: "ダブル", en: "Double", price: 12800 }, twin: { ja: "ツイン", en: "Twin", price: 14500 } };
Object.values(roomRates).forEach((room) => { room.price = gamePrice(room.price, "hotel"); });

export function initializeHotel(app, { inventory }) {
  const scene = app.querySelector('[data-scene="hotel"]');
  const room = app.querySelector("[data-hotel-room]");
  const lobby = app.querySelector("[data-hotel-lobby]");
  const guestRoom = app.querySelector("[data-hotel-guest-room]");
  const player = app.querySelector("[data-hotel-player]");
  const desk = app.querySelector("[data-hotel-desk]"), deskAction = app.querySelector("[data-hotel-desk-action]");
  const elevator = app.querySelector("[data-hotel-elevator]"), elevatorAction = app.querySelector("[data-hotel-elevator-action]");
  const bed = app.querySelector("[data-hotel-bed]"), bedAction = app.querySelector("[data-hotel-bed-action]");
  const phone = app.querySelector("[data-hotel-phone]"), phoneAction = app.querySelector("[data-hotel-phone-action]");
  const thermostat = app.querySelector("[data-hotel-thermostat]"), thermostatAction = app.querySelector("[data-hotel-thermostat-action]"), temperatureEl = app.querySelector("[data-hotel-temperature]");
  const roomDoor = app.querySelector("[data-hotel-room-door]"), roomDoorAction = app.querySelector("[data-hotel-room-door-action]");
  const towels = app.querySelector("[data-hotel-towels]");
  const overlay = app.querySelector("[data-hotel-overlay]"), modalContent = app.querySelector("[data-hotel-modal-content]"), toast = app.querySelector("[data-hotel-toast]");
  const pressed = new Set();
  const sleepVeil=document.createElement('div');sleepVeil.className='hotel-sleep-veil';sleepVeil.hidden=true;sleepVeil.dataset.hotelSleep='';sleepVeil.setAttribute('aria-hidden','true');app.append(sleepVeil);
  let sleepSession=null;
  const sleepWords=()=>sleepCopy[app.dataset.learningLanguage]||sleepCopy.Japanese;
  let nameFailures = 0, quizTokens = [], quizFeedback = "";
  const language=()=>app.dataset.learningLanguage||'Japanese';
  const t=key=>travelText(language(),key);
  let passportChecked=false;
  const checkInTokens=()=>checkInSentence(language()).tokens;
  const escapeText = (value) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  let mode = "lobby", position = { x: 0, y: 0 }, roomSize = { width: 0, height: 0 }, nearDesk = false, nearElevator = false, nearBed = false, nearPhone = false, nearThermostat = false, nearRoomDoor = false;
  let checkedIn = false, slept = false, checkoutComplete = false, stage = "reservation", hasReservation = true, guestName = "", nights = 1, roomType = "single", smoking = false, minibar = false, paying = false, temperature = 22, lastTime = performance.now(), toastTimer;
  if (!scene) return { start() {}, closeOverlay() { return false; } };

  function line(ja, en) { return `<div class="conversation-line"><h2 class="dialogue-primary" lang="ja">${ja}</h2><p class="dialogue-translation" lang="en">${en}</p></div>`; }
  function isActive() { return !scene.hidden; }
  function canMove() { return isActive() && !sleepSession && overlay.hidden && !inventory.isOpen(); }
  function renderPlayer() { player.style.setProperty("--hotel-player-x", `${position.x}px`); player.style.setProperty("--hotel-player-y", `${position.y}px`); }
  function distanceTo(element) { const x = Math.max(element.offsetLeft, Math.min(position.x, element.offsetLeft + element.offsetWidth)); const y = Math.max(element.offsetTop, Math.min(position.y, element.offsetTop + element.offsetHeight)); return Math.hypot(position.x - x, position.y - y); }
  function showToast(message,duration=1800) { clearTimeout(toastTimer); toast.textContent = message; toast.hidden = false; toastTimer = setTimeout(() => { toast.hidden = true; }, duration); }
  function placeAtEntrance() { roomSize = { width: room.clientWidth, height: room.clientHeight }; position = interiorSpawn(room); renderPlayer(); updateNearby(); }
  function isBlocked(next) {
    const halfX = 18, halfY = 25;
    if (next.x - halfX < 8 || next.x + halfX > room.clientWidth - 8 || next.y - halfY < 8 || next.y + halfY > room.clientHeight - 8) return true;
    const obstacles = mode === "lobby" ? [desk, elevator] : [bed];
    return obstacles.some((element) => next.x + halfX > element.offsetLeft && next.x - halfX < element.offsetLeft + element.offsetWidth && next.y + halfY > element.offsetTop && next.y - halfY < element.offsetTop + element.offsetHeight);
  }
  function moveBy(dx, dy) {
    if (!canMove()) return;
    const nextX = { x: position.x + dx, y: position.y }, nextY = { x: position.x, y: position.y + dy };
    if (dx && !isBlocked(nextX)) position.x = nextX.x;
    if (dy) { nextY.x = position.x; if (!isBlocked(nextY)) position.y = nextY.y; }
    renderPlayer(); updateNearby();
  }
  function updateNearby() {
    nearDesk = mode === "lobby" && distanceTo(desk) < 82; nearElevator = mode === "lobby" && distanceTo(elevator) < 70;
    nearBed = mode === "room" && distanceTo(bed) < 70; nearPhone = mode === "room" && distanceTo(phone) < 62; nearThermostat = mode === "room" && distanceTo(thermostat) < 62; nearRoomDoor = mode === "room" && distanceTo(roomDoor) < 65;
    deskAction.hidden = !nearDesk; elevatorAction.hidden = !(nearElevator && checkedIn && !checkoutComplete&&inventory.has('hotel-room-key')); bedAction.hidden = !(nearBed && !sleepSession); phoneAction.hidden = !nearPhone; thermostatAction.hidden = !nearThermostat; roomDoorAction.hidden = !nearRoomDoor;
    bedAction.querySelector(':scope > span:last-child').textContent=sleepWords().rest;
  }
  function baseTotal() { return ["checkout-payment", "checkout-complete"].includes(stage) ? (minibar ? 12 : 0) : roomRates[roomType].price * nights; }

  function renderFrontDesk() {
    let body = "";
    if (stage === "reservation") body = `${line("ご予約はございますか？", "Do you have a reservation?")}<div class="checkout-actions"><button class="primary-button" type="button" data-hotel-reservation="yes">はい <small>Yes</small></button><button class="secondary-button" type="button" data-hotel-reservation="no">いいえ <small>No, I need a room</small></button></div>`;
    else if (stage === "checkin-quiz") body = `${line("いらっしゃいませ。ご用件をお伺いします。", "")}<p>チェックインをお願いする表現を組み立ててください。</p><div class="practice-built-line">${quizTokens.map((index) => `<button type="button" data-hotel-remove-token="${index}">${checkInTokens()[index]}</button>`).join("") || "…"}</div><div class="practice-token-bank">${checkInTokens().map((token, index) => quizTokens.includes(index) ? "" : `<button type="button" data-hotel-token="${index}">${token}</button>`).join("")}</div><button class="primary-button" type="button" data-hotel-check-quiz>伝える</button><p class="hotel-quiz-feedback" role="status">${quizFeedback}</p>`;
    else if (stage === "name") body = `${line(hasReservation ? "ご予約のお名前をお願いします。" : "お名前をお願いします。", "")}<form class="hotel-name-form" data-hotel-name-form novalidate><input type="text" data-hotel-name-input autocomplete="off" aria-label="お名前の返答" placeholder="…" maxlength="60" aria-describedby="hotel-name-feedback hotel-name-hint"><button class="primary-button" type="submit">伝える</button></form><p id="hotel-name-feedback" class="hotel-quiz-feedback" role="status"></p><p id="hotel-name-hint" class="hotel-name-hint" ${nameFailures >= 2 ? "" : "hidden"}>${nameHints[language()]}</p>`;
    else if(stage==='passport')body=`${line(t('passportAsk'),'')}${travelDocumentArt('passport',language())}<button class="primary-button" data-hotel-show-passport>${t('showPassport')}</button>`;
    else if(stage==='passport-reviewed')body=`${line(t('passportChecked'),'')}${travelDocumentArt('passport',language())}<button class="primary-button" data-hotel-passport-done>${t('next')}</button>`;
    else if(stage==='bag-full'||stage==='passport-missing')body=`${line(t(stage==='bag-full'?'keySpace':'passportSpace'),'')}<div class="checkout-actions"><button class="primary-button" data-hotel-open-bag>${t('openBag')}</button><button class="secondary-button" data-hotel-retry-document>${t('retry')}</button></div>`;
    else if (stage === "nights") body = `${line("何泊のご予定ですか？", "How many nights will you be staying?")}<div class="hotel-choice-grid">${[1, 2, 3].map((value) => `<button type="button" data-hotel-nights="${value}"><strong>${value}泊</strong></button>`).join("")}</div>`;
    else if (stage === "room-type") body = `${line("お部屋のタイプはいかがなさいますか？", "What type of room would you like?")}<div class="hotel-room-grid">${Object.entries(roomRates).map(([id, item]) => `<button type="button" data-hotel-room-type="${id}"><strong lang="ja">${item.ja}</strong><b>一泊 ¥${item.price.toLocaleString("en-US")}</b></button>`).join("")}</div>`;
    else if (stage === "smoking") body = `${line("禁煙のお部屋でよろしいですか？", "Would you like a non-smoking room?")}<div class="checkout-actions"><button class="primary-button" type="button" data-hotel-smoking="no">禁煙 <small>Non-smoking</small></button><button class="secondary-button" type="button" data-hotel-smoking="yes">喫煙 <small>Smoking</small></button></div>`;
    else if (stage === "confirm") body = `${line("こちらの内容でよろしいですか？", "Would you like to confirm this stay?")}<article class="hotel-booking-summary"><p><span>お名前</span><b>${guestName || "当日受付"}</b></p><p><span>お部屋</span><b>${roomRates[roomType].ja} · ${smoking ? "喫煙" : "禁煙"}</b></p><p><span>ご宿泊</span><b>${nights}泊</b></p><footer><span>予定金額</span><strong>¥${baseTotal().toLocaleString("en-US")}</strong></footer></article><button class="primary-button" type="button" data-hotel-confirm>チェックイン</button>`;
    else if (stage === "key") body = `<section class="hotel-key-delivery">${line(t('keyGiven'),'')}${travelDocumentArt('key',language())}<p class="hotel-document-status">${t('keyStored')}</p><p class="hotel-direction">エレベーターは左手にございます。</p><button class="primary-button" data-hotel-key-done>${t('next')}</button></section>`;
    else if (stage === "reminder") body = `${line("502号室をご用意しております。", "Room 502 is ready for you.")}<p class="hotel-direction">左手のエレベーターをご利用ください。</p><button class="secondary-button" data-hotel-start-checkout>${t('checkout')}</button><button class="secondary-button" type="button" data-hotel-close-dialogue>閉じる</button>`;
    modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${body}</section>`;
    if (stage === "name") modalContent.querySelector("input")?.focus();
  }
  function openDesk() {
    if (checkoutComplete) { modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${line("ありがとうございました。またお越しくださいませ。", "Thank you very much. Please stay with us again.")}</section>`; overlay.hidden = false; return; }
    if (slept) { stage = "extras"; renderCheckout(); }
    else { if(checkedIn)stage='reminder';renderFrontDesk(); }
    overlay.hidden = false; pressed.clear();
  }
  function renderCheckout() {
    let body = "";
    if (stage === "extras") body = `${line("追加のご利用はございますか？", "Did you use anything from the minibar?")}<div class="checkout-actions"><button class="secondary-button" type="button" data-hotel-minibar="yes">はい <small>Yes · ◈12</small></button><button class="primary-button" type="button" data-hotel-minibar="no">いいえ <small>No</small></button></div>`;
    else if (stage === "checkout-payment") body = `${line("お支払い方法はいかがなさいますか？", "How would you like to pay?")}<article class="hotel-booking-summary"><p><span>${roomRates[roomType].ja} × ${nights}泊</span><b>¥${(roomRates[roomType].price * nights).toLocaleString("en-US")}</b></p><p><span>お預かり済み</span><b>−◈${(roomRates[roomType].price * nights).toLocaleString("en-US")}</b></p>${minibar ? '<p><span>ミニバー</span><b>◈12</b></p>' : ""}<footer><span>合計</span><strong>¥${baseTotal().toLocaleString("en-US")}</strong></footer></article><div class="market-payment-options">${payments.map((item) => `<button type="button" data-hotel-payment="${item.id}" ${paying ? "disabled" : ""}><span>${item.icon}</span><strong>${item.ja}</strong><small>${item.en}</small></button>`).join("")}</div>${paying ? '<div class="payment-pending">•••</div>' : ""}`;
    else body = `${line("チェックアウトが完了しました。", "Your check-out is complete.")}<div class="hotel-payment-success">✓</div><p class="hotel-direction">お気をつけてお帰りください。<small>Have a safe trip.</small></p>`;
    modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${body}</section>`;
  }
  function completeCheckIn() { if(checkedIn)return;if(!passportChecked||!inventory.has('passport')){stage='passport';renderFrontDesk();return;}if(!inventory.canReceive('hotel-room-key')){stage='bag-full';renderFrontDesk();return;}const booking={roomType,nights,guestName};if(!playerState.purchase(roomRates[roomType].price*nights,()=>inventory.give('hotel-room-key',booking)))return;checkedIn=true;checkoutComplete=false;playerState.reward('hotel:checkin',40);stage='key';renderFrontDesk();updateNearby(); }
  function enterGuestRoom() { if(sleepSession||!checkedIn||checkoutComplete||!inventory.has('hotel-room-key'))return;mode = "room"; room.className = "hotel-room is-guest-room"; lobby.hidden = true; guestRoom.hidden = false; overlay.hidden = true; roomSize={width:room.clientWidth,height:room.clientHeight};position = { x:Math.max(30,roomDoor.offsetLeft-44), y:Math.min(room.clientHeight-35,roomDoor.offsetTop+roomDoor.offsetHeight/2) }; pressed.clear();renderPlayer(); updateNearby(); }
  function returnToLobby() {
    if(sleepSession)return;
    mode = "lobby"; room.className = "hotel-room is-lobby"; lobby.hidden = false; guestRoom.hidden = true;
    roomSize = { width: room.clientWidth, height: room.clientHeight };
    position = { x: elevator.offsetLeft + elevator.offsetWidth / 2, y: Math.min(room.clientHeight - 35, elevator.offsetTop + elevator.offsetHeight + 42) };
    pressed.clear(); renderPlayer(); updateNearby();
    showToast(slept ? "フロントでチェックアウトしてください" : "ロビーに戻りました");
  }

  function openPhone() { overlay.hidden = false; modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${line("フロントでございます。", "Front desk. How may I help you?")}<div class="hotel-request-grid"><button type="button" data-hotel-request="towels">タオルをお願いします <small>Extra towels, please</small></button><button type="button" data-hotel-request="wifi">Wi-Fiのパスワードを教えてください <small>May I have the Wi-Fi password?</small></button><button type="button" data-hotel-request="late">レイトチェックアウトはできますか？ <small>Is late check-out available?</small></button></div></section>`; }
  function answerRequest(request) {
    playerState.reward(`hotel:phone:${request}`, 10);
    const responses = { towels: ["かしこまりました。すぐにお持ちします。", "Certainly. We’ll bring them right away."], wifi: ["パスワードは SAKURA502 です。", "The password is SAKURA502."], late: ["正午まで延長できます。", "We can extend your check-out until noon."] };
    const response = responses[request]; modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${line(response[0], response[1])}<button class="primary-button" type="button" data-hotel-close-dialogue>ありがとうございます <small>Thank you</small></button></section>`;
    if (request === "towels") setTimeout(() => { towels.hidden = false; showToast("タオルが届きました"); }, 4500);
  }
  function openThermostat() { overlay.hidden = false; renderThermostat(); }
  function renderThermostat() { modalContent.innerHTML = `<section class="venue-dialogue hotel-dialogue">${line("室温を調整します。", "Adjust the room temperature.")}<div class="hotel-temperature-control"><button type="button" data-hotel-temp="down">−</button><strong>${temperature}°C</strong><button type="button" data-hotel-temp="up">＋</button></div></section>`; }
  function beginRest(){
    if(sleepSession||mode!=='room'||!nearBed||!canMove())return;
    const plan=playerState.beginSleep();if(!plan.ok){if(plan.reason==='limit')showToast(sleepWords().limit,6500);return;}
    sleepSession={plan,started:performance.now(),placed:false};pressed.clear();toast.hidden=true;
    app.dataset.hotelSleeping='true';sleepVeil.hidden=false;sleepVeil.style.opacity='0';updateNearby();
  }
  function placeBesideBed(){
    const candidates=[{x:bed.offsetLeft+bed.offsetWidth+42,y:bed.offsetTop+bed.offsetHeight/2},{x:bed.offsetLeft+bed.offsetWidth/2,y:bed.offsetTop+bed.offsetHeight+42},{x:bed.offsetLeft-42,y:bed.offsetTop+bed.offsetHeight/2}];
    const furniture=[phone,thermostat,towels,roomDoor].filter(el=>!el.hidden);
    position=candidates.find(p=>!isBlocked(p)&&!furniture.some(el=>p.x+18>el.offsetLeft&&p.x-18<el.offsetLeft+el.offsetWidth&&p.y+25>el.offsetTop&&p.y-25<el.offsetTop+el.offsetHeight))||position;renderPlayer();
  }
  function clearSleep(){sleepSession=null;sleepVeil.hidden=true;sleepVeil.style.opacity='0';delete app.dataset.hotelSleeping;pressed.clear();}
  function updateSleep(time){
    if(!sleepSession)return;
    if(!isActive()||!playerState.snapshot().journey.active){playerState.cancelSleep(sleepSession.plan);clearSleep();return;}
    const duration=time-sleepSession.started;sleepVeil.style.opacity=String(sleepOpacity(duration));
    if(duration>=7000&&!sleepSession.placed){placeBesideBed();sleepSession.placed=true;}
    if(duration>=SLEEP_DURATION){const {plan}=sleepSession;clearSleep();slept=true;playerState.finishSleep(plan);updateNearby();if(playerState.snapshot().journey.active)showToast(plan.count===3?sleepWords().third:plan.night?sleepWords().morning:sleepWords().nap,6500);}
  }
  function pay() { if (paying || checkoutComplete || stage !== "checkout-payment" || !playerState.spend(baseTotal())) return; paying = true; renderCheckout(); setTimeout(() => { paying = false; inventory.take('hotel-room-key'); checkoutComplete = true; checkedIn = false; stage = "checkout-complete"; playerState.reward("hotel:checkout", 20); renderCheckout(); updateNearby(); }, 900); }
  function closeOverlay() { if (overlay.hidden) return false; if (paying) return true; overlay.hidden = true; return true; }
  function interact() { if(sleepSession)return; if (!overlay.hidden) { closeOverlay(); return; } if (mode === "lobby") { if (nearDesk) openDesk(); else if (nearElevator && checkedIn) enterGuestRoom(); } else { if(nearBed)beginRest();else if (nearPhone) openPhone(); else if (nearThermostat) openThermostat(); else if (nearRoomDoor) returnToLobby(); } }

  function loop(time) {
    const elapsed = Math.min((time - lastTime) / 1000 || 0, .04); lastTime = time;
    if (canMove() && pressed.size) { const vector = [...pressed].reduce((sum, d) => ({ x: sum.x + VECTORS[d].x, y: sum.y + VECTORS[d].y }), { x: 0, y: 0 }); const length = Math.hypot(vector.x, vector.y) || 1; moveBy(vector.x / length * MOVE_SPEED * elapsed, vector.y / length * MOVE_SPEED * elapsed); }
    updateSleep(time);
    requestAnimationFrame(loop);
  }
  function beginMove(direction, immediate = false) { if (!VECTORS[direction] || !canMove()) return; if (immediate && !pressed.has(direction)) moveBy(VECTORS[direction].x * 8.8, VECTORS[direction].y * 8.8); pressed.add(direction); }
  function stopMove(direction) { pressed.delete(direction); }

  bedAction.addEventListener('click',beginRest);
  app.addEventListener('click',event=>{if(sleepSession&&!event.target.closest('[data-journey-pause],[data-journey-action]')){event.preventDefault();event.stopImmediatePropagation();}},true);
  document.addEventListener('keydown',event=>{if(!sleepSession)return;if(event.target.closest('[data-journey-pause],[data-journey-action]'))return;event.preventDefault();event.stopImmediatePropagation();if(event.key==='Escape')playerState.setPaused(true);if(event.key==='Tab')app.querySelector('[data-journey-pause]')?.focus();},true);
  deskAction.addEventListener("click", openDesk); elevatorAction.addEventListener("click", enterGuestRoom); phoneAction.addEventListener("click", openPhone); thermostatAction.addEventListener("click", openThermostat); roomDoorAction.addEventListener("click", returnToLobby); app.querySelector("[data-hotel-close]").addEventListener("click", closeOverlay); overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(); });
  modalContent.addEventListener("submit", (event) => {
    if (!event.target.matches("[data-hotel-name-form]")) return;
    event.preventDefault();
    const input = event.target.querySelector("[data-hotel-name-input]");
    const value = input.value.normalize("NFKC").trim();
    const response=guestNameReply(value,language());
    if (!response.valid) {
      nameFailures += 1;
      input.classList.add("is-error"); input.setAttribute("aria-invalid", "true");
      modalContent.querySelector("#hotel-name-feedback").textContent = "すみません、もう一度お願いします。文で答えてください。";
      modalContent.querySelector("#hotel-name-hint").textContent=nameHints[language()]; modalContent.querySelector("#hotel-name-hint").hidden = nameFailures < 2;
      input.focus(); input.select(); return;
    }
    guestName = escapeText(response.name); nameFailures = 0;passportChecked=false; stage = "passport"; renderFrontDesk();
  });
  modalContent.addEventListener("click", (event) => {
    const token = event.target.closest("[data-hotel-token]"), removeToken = event.target.closest("[data-hotel-remove-token]");
    if (token && stage === "checkin-quiz") { const index = Number(token.dataset.hotelToken); if (!quizTokens.includes(index)) quizTokens.push(index); quizFeedback = ""; renderFrontDesk(); return; }
    if (removeToken && stage === "checkin-quiz") { quizTokens = quizTokens.filter((index) => index !== Number(removeToken.dataset.hotelRemoveToken)); renderFrontDesk(); return; }
    if (event.target.closest("[data-hotel-check-quiz]") && stage === "checkin-quiz") { if (normalizeReply(quizTokens.map((index) => checkInTokens()[index]).join("")) === normalizeReply(checkInSentence(language()).answer)) { stage = "name"; quizFeedback = ""; } else quizFeedback = "すみません、語順を確認してもう一度お願いします。"; renderFrontDesk(); return; }
    if(event.target.closest('[data-hotel-show-passport]')){if(stage!=='passport')return;if(!inventory.has('passport'))stage='passport-missing';else{passportChecked=true;stage='passport-reviewed';}renderFrontDesk();return;}
    if(event.target.closest('[data-hotel-passport-done]')){if(!passportChecked)return;stage='nights';renderFrontDesk();return;}
    if(event.target.closest('[data-hotel-open-bag]')){closeOverlay();inventory.open();return;}
    if(event.target.closest('[data-hotel-retry-document]')){if(stage==='bag-full')completeCheckIn();else{stage='passport';renderFrontDesk();}return;}
    if(event.target.closest('[data-hotel-start-checkout]')){if(!checkedIn)return;stage='extras';renderCheckout();return;}
    const reservation = event.target.closest("[data-hotel-reservation]"), nightsButton = event.target.closest("[data-hotel-nights]"), roomButton = event.target.closest("[data-hotel-room-type]"), smokingButton = event.target.closest("[data-hotel-smoking]"), minibarButton = event.target.closest("[data-hotel-minibar]"), payment = event.target.closest("[data-hotel-payment]"), request = event.target.closest("[data-hotel-request]"), temp = event.target.closest("[data-hotel-temp]");
    if (reservation) { hasReservation = reservation.dataset.hotelReservation === "yes"; guestName = ""; nameFailures = 0; quizTokens = []; quizFeedback = ""; stage = "checkin-quiz"; renderFrontDesk(); }
    else if (nightsButton) { nights = Number(nightsButton.dataset.hotelNights); stage = "room-type"; renderFrontDesk(); }
    else if (roomButton) { roomType = roomButton.dataset.hotelRoomType; smoking=false; stage = language()!=='Japanese'?'confirm':'smoking'; renderFrontDesk(); }
    else if (smokingButton) { smoking = smokingButton.dataset.hotelSmoking === "yes"; stage = "confirm"; renderFrontDesk(); }
    else if (event.target.closest("[data-hotel-confirm]")) { completeCheckIn(); }
    else if (event.target.closest("[data-hotel-key-done]")) { closeOverlay(); showToast("左手のエレベーターへお進みください"); }
    else if (minibarButton) { minibar = minibarButton.dataset.hotelMinibar === "yes"; stage = "checkout-payment"; renderCheckout(); }
    else if (payment) pay();
    else if (request) answerRequest(request.dataset.hotelRequest);
    else if (temp) { temperature = Math.max(18, Math.min(28, temperature + (temp.dataset.hotelTemp === "up" ? 1 : -1))); temperatureEl.textContent = `${temperature}°C`; renderThermostat(); }
    else if (event.target.closest("[data-hotel-close-dialogue]")) closeOverlay();
  });
  document.addEventListener("keydown", (event) => { if (!isActive() || app.dataset.inventoryOpen || event.target.matches("input, textarea, select")) return; const direction = MOVE_KEYS[event.key]; if (direction) { event.preventDefault(); beginMove(direction, true); return; } if (event.code === "Space" && !event.repeat) { event.preventDefault(); interact(); } });
  document.addEventListener("keyup", (event) => { const direction = MOVE_KEYS[event.key]; if (direction) stopMove(direction); });
  app.querySelectorAll("[data-hotel-direction]").forEach((button) => { const direction = button.dataset.hotelDirection; button.addEventListener("pointerdown", (event) => { event.preventDefault(); beginMove(direction, true); button.setPointerCapture?.(event.pointerId); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => button.addEventListener(name, () => stopMove(direction))); });
  window.addEventListener("blur", () => { pressed.clear(); }); window.addEventListener("resize", () => { if (!roomSize.width) return; const next = { width: room.clientWidth, height: room.clientHeight }; position.x *= next.width / roomSize.width; position.y *= next.height / roomSize.height; roomSize = next; renderPlayer(); updateNearby(); });
  function start() { elevatorAction.querySelector(':scope > span:last-child').textContent=t('elevator');const held=inventory.get("hotel-room-key");if(held){checkedIn=true;checkoutComplete=false;const booking=held.data||{};roomType=roomRates[booking.roomType]?booking.roomType:"single";nights=Math.min(3,Math.max(1,Number(booking.nights)||1));guestName=typeof booking.guestName==="string"?booking.guestName:"";}else if(checkedIn||checkoutComplete){checkedIn=false;checkoutComplete=false;slept=false;passportChecked=false;stage="reservation";} mode = "lobby"; room.className = "hotel-room is-lobby"; lobby.hidden = false; guestRoom.hidden = true; closeOverlay(); requestAnimationFrame(placeAtEntrance); }
  requestAnimationFrame(loop);
  initializeInteriorTap(app,{room,scene,getPosition:()=>position,setPosition:p=>{position=p;renderPlayer();updateNearby();},canMove,isBlocked,getObstacles:()=>(mode==="lobby"?[desk,elevator]:[bed]),getMargins:()=>({}),speed:MOVE_SPEED,pressed:pressed});
  return { start, closeOverlay, openDesk };
}
