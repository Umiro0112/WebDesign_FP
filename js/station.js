import {initializeInteriorTap} from './interior-tap.js?v=mobile-70';
import { sceneTime as performance, sceneTimeout as setTimeout, clearSceneTimeout as clearTimeout, sceneInterval as setInterval, clearSceneInterval as clearInterval, sceneFrame as requestAnimationFrame } from "./scene-time.js?v=pause-18";
import { interiorSpawn } from "./interior-spawn.js?v=side-doors-8";
import { playerState } from "./player-state.js?v=comfort-76";
import { gamePrice } from "./game-prices.js?v=pause-18";
import {L,activeLanguage} from './locale-core.js?v=neighbors-88';
import {stationText,stationPayments,renderTicketScreen} from './station-ui.js?v=station-29';

const MOVE_SPEED = 188;
const MOVE_KEYS = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
const VECTORS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const destinations = {
  shinjuku: { ja: "新宿", en: "Shinjuku", fare: 210, platform: 2, lineJa: "山手線", lineEn: "Yamanote Line", direction: "内回り · Inner loop", minutes: 8 },
  ueno: { ja: "上野", en: "Ueno", fare: 180, platform: 1, lineJa: "山手線", lineEn: "Yamanote Line", direction: "外回り · Outer loop", minutes: 6 },
  asakusa: { ja: "浅草", en: "Asakusa", fare: 220, platform: 3, lineJa: "銀座線", lineEn: "Ginza Line", direction: "浅草方面 · For Asakusa", minutes: 10 },
};
const payments = [{ id: "cash", icon: "¥", ja: "現金", en: "Cash" }, { id: "card", icon: "▰", ja: "カード", en: "Card" }, { id: "mobile", icon: "▣", ja: "スマホ決済", en: "Mobile Payment" }];
Object.values(destinations).forEach((destination) => { destination.fare = gamePrice(destination.fare); });

export function initializeStation(app, { inventory, onExit }) {
  const scene = app.querySelector('[data-scene="station"]'), room = app.querySelector("[data-station-room]"), concourse = app.querySelector("[data-station-concourse]"), platform = app.querySelector("[data-station-platform]"), player = app.querySelector("[data-station-player]");
  const map = app.querySelector("[data-station-map]"), mapAction = app.querySelector("[data-station-map-action]"), machine = app.querySelector("[data-station-machine]"), machineAction = app.querySelector("[data-station-machine-action]"), gates = app.querySelector("[data-station-gates]"), gateAction = app.querySelector("[data-station-gate-action]");
  const route = app.querySelector("[data-station-route]"), routeLabel = app.querySelector("[data-station-route-label]"), gateLabel = app.querySelector("[data-station-gate-label]");
  const train = app.querySelector("[data-station-train]"), trainLabel = app.querySelector("[data-station-train-label]"), board = app.querySelector("[data-platform-board]"), boardAction = app.querySelector("[data-station-board-action]"), trainAction = app.querySelector("[data-station-board-train]"), waitLabel = app.querySelector("[data-platform-wait]");
  const overlay = app.querySelector("[data-station-overlay]"), modalContent = app.querySelector("[data-station-modal-content]"), toast = app.querySelector("[data-station-toast]");
  const pressed = new Set();
  const booth=app.querySelector('[data-station-booth]'),staff=app.querySelector('.station-staff'),helpAction=app.querySelector('[data-station-help-action]');
  const loading=document.createElement('div');loading.className='station-journey-loading';loading.hidden=true;loading.setAttribute('role','status');loading.setAttribute('aria-live','polite');app.append(loading);
  const t=key=>stationText(activeLanguage(),key);
  const machineDestinations=()=>Object.entries(destinations).map(([id,item])=>({id,name:L(item.ja),fare:item.fare}));
  machine.querySelector('.station-machine-bank').innerHTML=[1,2,3].map(n=>`<button type="button" class="station-terminal" data-station-terminal="${n}" aria-label="${t('buy')} ${n}"><span class="station-mini-screen" aria-hidden="true"><i></i><i></i><i></i><i></i></span><i class="station-mini-reader" aria-hidden="true"></i><i class="station-mini-slot" aria-hidden="true"></i></button>`).join('');
  let nearStaff=false,ticketCollected=false,traveling=false,travelTimer=null,visit=0,overlayMode='',helpTopic='welcome',helpDestination=null;
  let mode = "concourse", position = { x: 0, y: 0 }, roomSize = { width: 0, height: 0 }, nearMap = false, nearMachine = false, nearGate = false, nearBoard = false, nearTrain = false;
  let destinationId = null, ticketType = "one-way", passengers = 1, hasTicket = false, tripComplete = false, stage = "type", paying = false, trainArrived = false, arrivalTimer = null, countdownTimer = null, seconds = 8, lastTime = performance.now(), toastTimer;
  if (!scene) return { start() {}, closeOverlay() { return false; } };

  function line(ja, en) { return `<div class="conversation-line"><h2 class="dialogue-primary" lang="ja">${ja}</h2><p class="dialogue-translation" lang="en">${en}</p></div>`; }
  function isActive() { return !scene.hidden; }
  function canMove() { return isActive() && !traveling && overlay.hidden && !inventory.isOpen(); }
  function renderPlayer() { player.style.setProperty("--station-player-x", `${position.x}px`); player.style.setProperty("--station-player-y", `${position.y}px`); }
  function distanceTo(element) { const x = Math.max(element.offsetLeft, Math.min(position.x, element.offsetLeft + element.offsetWidth)); const y = Math.max(element.offsetTop, Math.min(position.y, element.offsetTop + element.offsetHeight)); return Math.hypot(position.x - x, position.y - y); }
  function showToast(message) { clearTimeout(toastTimer); toast.textContent = message; toast.hidden = false; toastTimer = setTimeout(() => { toast.hidden = true; }, 1800); }
  function placeAtEntrance() { roomSize = { width: room.clientWidth, height: room.clientHeight }; position = interiorSpawn(room); renderPlayer(); updateNearby(); }
  function isBlocked(next) {
    const halfX = 18, halfY = 25;
    if (next.x - halfX < 8 || next.x + halfX > room.clientWidth - 8 || next.y - halfY < 8 || next.y + halfY > room.clientHeight - 8) return true;
    const obstacles = mode === "concourse" ? [map, machine, gates,booth] : [board];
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
    nearStaff=mode==='concourse'&&distanceTo(staff)<78;
    helpAction.hidden=!nearStaff||!overlay.hidden;
    helpAction.style.left=`${staff.offsetLeft}px`;helpAction.style.top=`${staff.offsetTop-12}px`;
    nearMap = mode === "concourse" && distanceTo(map) < 68; nearMachine = mode === "concourse" && distanceTo(machine) < 68; nearGate = mode === "concourse" && distanceTo(gates) < 72;
    nearBoard = mode === "platform" && distanceTo(board) < 68; nearTrain = mode === "platform" && trainArrived && distanceTo(train) < 85;
    mapAction.hidden = !nearMap; machineAction.hidden = !nearMachine; gateAction.hidden = !nearGate; boardAction.hidden = !nearBoard; trainAction.hidden = !nearTrain;
  }
  function destination() { const item=destinations[destinationId];if(activeLanguage()==='Japanese')return item;return {...item,ja:L(item.ja),en:L(item.ja),lineJa:L(item.lineJa),lineEn:L(item.lineJa),direction:L(item.ja+'方面')}; }
  function fareTotal() { return destination().fare * passengers * (ticketType === "round-trip" ? 2 : 1); }

  function renderRouteMap() {
    overlay.hidden = false; pressed.clear();
    modalContent.innerHTML = `<section class="station-route-panel">${line("どちらまで行かれますか？", "Where are you traveling to?")}<div class="station-destination-grid">${Object.entries(destinations).map(([id, item]) => `<button type="button" data-station-destination="${id}"><span>${item.platform}</span><strong lang="ja">${item.ja}</strong><small>${item.en}</small><b>¥${item.fare}</b></button>`).join("")}</div></section>`;
  }
  function chooseDestination(id) {
    if(!destinations[id]||hasTicket||paying)return;
    destinationId = id; const item = destination(); route.hidden = false; routeLabel.textContent = `${item.ja} · ${item.lineJa} · ${item.platform}番線`; gateLabel.textContent = `${item.platform}番線`; overlay.hidden = true; showToast("次に券売機できっぷをお買いください");
    if(overlayMode==='machine'){stage='type';overlay.hidden=false;renderMachine();}
  }
  function ticketSummary() { const item = destination(); return `<article class="station-ticket-summary"><div><span>目的地</span><strong>${item.ja}</strong></div><p><span>きっぷ</span><b>${ticketType === "round-trip" ? "往復" : "片道"}</b></p><p><span>人数</span><b>${passengers}名</b></p><footer><span>合計</span><strong>¥${fareTotal().toLocaleString("en-US")}</strong></footer></article>`; }
  function renderMachine() {
    overlayMode='machine';if(!destinationId)stage='destination';
    modalContent.innerHTML=renderTicketScreen({language:activeLanguage(),stage,destinations:machineDestinations(),destinationId,ticketType,passengers,total:destinationId?fareTotal():0,paying});
  }
  function openMachine() { if(traveling)return;stage = hasTicket ? "complete" : destinationId?'type':'destination'; overlay.hidden = false; pressed.clear(); renderMachine();updateNearby(); }
  function pay(method) { if (!stationPayments(activeLanguage()).includes(method)||paying || hasTicket || stage !== "payment" || !playerState.spend(fareTotal())) return; paying = true;const token=visit; renderMachine(); setTimeout(() => { if(token!==visit)return;paying = false; hasTicket = true;ticketCollected=false; stage = "complete"; playerState.reward("station:ticket", 10); renderMachine(); updateNearby(); }, 900); }
  function openGate() {
    if(traveling)return;overlay.hidden = false;overlayMode='gate';pressed.clear();
    const ready=hasTicket&&ticketCollected;
    modalContent.innerHTML=`<section class="venue-dialogue station-dialogue">${line(t(ready?'enterGate':hasTicket?'takeFirst':'noTicket'),'')}${ready?`<div class="station-gate-animation"><span>🎫</span><i></i></div><button class="primary-button" data-station-enter-platform>${t('passGate')}</button>`:`<button class="secondary-button" data-station-close-dialogue>${L('閉じる')}</button>`}</section>`;
  }
  function enterPlatform() {
    if(!hasTicket||!ticketCollected||mode!=='concourse')return;
    mode = "platform"; hasTicket = false; room.className = "station-room is-platform"; concourse.hidden = true; platform.hidden = false; overlay.hidden = true; trainArrived = false; train.classList.remove("is-arrived"); trainLabel.textContent = "まもなく到着"; seconds = 8;
    const item = destination(); app.querySelector("[data-platform-number]").textContent = item.platform; app.querySelector("[data-platform-line]").textContent = item.lineJa; app.querySelector("[data-platform-direction]").textContent = activeLanguage()==='Japanese'?`${item.direction} · ${item.en}`:item.direction; waitLabel.textContent = `次の電車：${seconds}秒`;
    position = { x: room.clientWidth / 2, y: room.clientHeight - 62 }; renderPlayer(); updateNearby();
    clearInterval(countdownTimer); clearTimeout(arrivalTimer); countdownTimer = setInterval(() => { seconds -= 1; waitLabel.textContent = `次の電車：${Math.max(0, seconds)}秒`; }, 1000);
    arrivalTimer = setTimeout(() => { clearInterval(countdownTimer); trainArrived = true; train.classList.add("is-arrived"); trainLabel.textContent = `${item.ja}方面`; waitLabel.textContent = "電車が到着しました"; showToast("電車が到着しました"); updateNearby(); }, 8000);
  }
  function openBoard() { const item = destination(); overlay.hidden = false; modalContent.innerHTML = `<section class="venue-dialogue station-dialogue">${line(`${item.platform}番線、${item.lineJa}です。`, `Platform ${item.platform}, ${item.lineEn}.`)}<article class="station-platform-summary"><span>${item.direction}</span><strong>${item.ja}</strong><small>${item.en} · 約${item.minutes}分 / about ${item.minutes} min</small></article><button class="secondary-button" type="button" data-station-close-dialogue>閉じる <small>Close</small></button></section>`; }
  function boardTrain() {
    if(traveling||mode!=='platform'||!trainArrived||!nearTrain)return;
    traveling=true;mode='traveling';pressed.clear();overlay.hidden=true;app.dataset.stationTraveling='true';loading.innerHTML=`<i aria-hidden="true"></i><p>${t('loading')}</p>`;loading.hidden=false;
    clearInterval(countdownTimer);clearTimeout(arrivalTimer);const token=visit;
    travelTimer=setTimeout(()=>{if(token!==visit||!traveling)return;traveling=false;delete app.dataset.stationTraveling;loading.hidden=true;tripComplete=true;mode='concourse';room.className='station-room is-concourse';concourse.hidden=false;platform.hidden=true;playerState.change(0,8);playerState.reward('station:ride',25);onExit?.();showToast(t('arrival'));},3200);
  }
  function renderHelp(){const b=(id,text)=>`<button class="secondary-button" data-station-help="${id}">${text}</button>`;let body='';
    if(helpTopic==='welcome')body=line(t('help'),'')+`<div class="station-help-choices">${b('buy',t('howBuy'))}${b('platform',t('whichPlatform'))}${b('gate',t('howGate'))}${b('thanks',t('thanks'))}</div>`;
    else if(helpTopic==='platform'&&!helpDestination)body=line(t('askDestination'),'')+`<div class="station-help-choices">${machineDestinations().map(d=>`<button class="secondary-button" data-station-ask-platform="${d.id}">${d.name}</button>`).join('')}</div>`;
    else {const item=helpDestination?destinations[helpDestination]:null;body=line(t(helpTopic==='buy'?'buyHelp':helpTopic==='gate'?'gateHelp':'platformAnswer'),'')+(item?`<article class="station-platform-summary"><strong>${L(item.ja)} · ${L(item.platform+'番線')}</strong><p>${L(item.lineJa)}</p></article>`:'')+`<div class="station-help-choices">${b('again',t('again'))}${b('thanks',t('thanks'))}</div>`;}
    modalContent.innerHTML=`<section class="venue-dialogue station-dialogue">${body}</section>`;}
  function openHelp(){if(traveling||paying)return;pressed.clear();overlayMode='help';helpTopic='welcome';helpDestination=null;overlay.hidden=false;renderHelp();updateNearby();}
  function closeOverlay() { if (overlay.hidden) return false; if (paying||traveling) return true; overlay.hidden = true;updateNearby(); return true; }
  function interact() { if(traveling)return;if (!overlay.hidden) { closeOverlay(); return; } if (mode === "concourse") { if(nearStaff)openHelp();else if (nearMap) {overlayMode='route';renderRouteMap();} else if (nearMachine) openMachine(); else if (nearGate) openGate(); } else { if (nearTrain) boardTrain(); else if (nearBoard) openBoard(); } }
  function loop(time) { const elapsed = Math.min((time - lastTime) / 1000 || 0, .04); lastTime = time; if (canMove() && pressed.size) { const vector = [...pressed].reduce((sum, d) => ({ x: sum.x + VECTORS[d].x, y: sum.y + VECTORS[d].y }), { x: 0, y: 0 }); const length = Math.hypot(vector.x, vector.y) || 1; moveBy(vector.x / length * MOVE_SPEED * elapsed, vector.y / length * MOVE_SPEED * elapsed); } requestAnimationFrame(loop); }
  function beginMove(direction, immediate = false) { if (!VECTORS[direction] || !canMove()) return; if (immediate && !pressed.has(direction)) moveBy(VECTORS[direction].x * 8.8, VECTORS[direction].y * 8.8); pressed.add(direction); }
  function stopMove(direction) { pressed.delete(direction); }

  map.addEventListener("click", () => {if(nearMap){overlayMode='route';renderRouteMap();}});machine.querySelectorAll('[data-station-terminal]').forEach(button=>button.addEventListener('click',()=>nearMachine&&openMachine()));helpAction.addEventListener('click',()=>nearStaff&&openHelp()); machineAction.addEventListener("click", ()=>nearMachine&&openMachine()); gateAction.addEventListener("click", ()=>nearGate&&openGate()); boardAction.addEventListener("click", openBoard); trainAction.addEventListener("click", boardTrain); app.querySelector("[data-station-close]").addEventListener("click", closeOverlay); overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(); });
  modalContent.addEventListener("click", (event) => {
    if(paying||traveling)return;
    const help=event.target.closest('[data-station-help]'),ask=event.target.closest('[data-station-ask-platform]');
    if(help){const topic=help.dataset.stationHelp;if(topic==='thanks'){if(helpTopic!=='welcome')playerState.reward('station:help:'+helpTopic,15);closeOverlay();return;}helpTopic=topic==='again'?'welcome':topic;helpDestination=null;renderHelp();return;}
    if(ask){if(!destinations[ask.dataset.stationAskPlatform])return;helpDestination=ask.dataset.stationAskPlatform;renderHelp();return;}
    if(event.target.closest('[data-station-cancel]')){closeOverlay();return;}
    if(event.target.closest('[data-station-back]')){stage={type:'destination',passengers:'type',confirm:'passengers',payment:'confirm'}[stage]||'destination';renderMachine();return;}
    const destinationButton = event.target.closest("[data-station-destination]"), typeButton = event.target.closest("[data-station-ticket-type]"), passengersButton = event.target.closest("[data-station-passengers]"), payment = event.target.closest("[data-station-payment]");
    if (destinationButton) chooseDestination(destinationButton.dataset.stationDestination);
    else if (typeButton) { ticketType = typeButton.dataset.stationTicketType; stage = "passengers"; renderMachine(); }
    else if (passengersButton) { passengers = Number(passengersButton.dataset.stationPassengers); stage = "confirm"; renderMachine(); }
    else if (event.target.closest("[data-station-confirm]")) { stage = "payment"; renderMachine(); }
    else if (payment) pay(payment.dataset.stationPayment);
    else if (event.target.closest("[data-station-ticket-done]")) { if(!hasTicket)return;ticketCollected=true;closeOverlay(); showToast(t('collected')); }
    else if (event.target.closest("[data-station-enter-platform]")) enterPlatform();
    else if (event.target.closest("[data-station-close-dialogue]")) closeOverlay();
  });
  document.addEventListener("keydown", (event) => { if (!isActive() || app.dataset.inventoryOpen || event.target.matches("input, textarea, select")) return; const direction = MOVE_KEYS[event.key]; if (direction) { event.preventDefault(); beginMove(direction, true); return; } if (event.code === "Space" && !event.repeat) { event.preventDefault(); interact(); } });
  document.addEventListener("keyup", (event) => { const direction = MOVE_KEYS[event.key]; if (direction) stopMove(direction); });
  app.querySelectorAll("[data-station-direction]").forEach((button) => { const direction = button.dataset.stationDirection; button.addEventListener("pointerdown", (event) => { event.preventDefault(); beginMove(direction, true); button.setPointerCapture?.(event.pointerId); }); ["pointerup", "pointercancel", "lostpointercapture"].forEach((name) => button.addEventListener(name, () => stopMove(direction))); });
  window.addEventListener("blur", () => pressed.clear()); window.addEventListener("resize", () => { if (!roomSize.width) return; const next = { width: room.clientWidth, height: room.clientHeight }; position.x *= next.width / roomSize.width; position.y *= next.height / roomSize.height; roomSize = next; renderPlayer(); updateNearby(); });
  function start() {if(paying){requestAnimationFrame(placeAtEntrance);return;}visit++;traveling=false;paying=false;clearTimeout(travelTimer);loading.hidden=true;delete app.dataset.stationTraveling;app.querySelector('[data-station-booth-sign]').textContent=t('booth');helpAction.querySelector(':scope > span:last-child').textContent=t('talk');staff.setAttribute('aria-label',t('talk')); if (tripComplete) { destinationId = null; ticketType = "one-way"; passengers = 1; hasTicket = false;ticketCollected=false; tripComplete = false; route.hidden = true;gateLabel.textContent=t('gate'); } mode = "concourse"; room.className = "station-room is-concourse"; concourse.hidden = false; platform.hidden = true; clearInterval(countdownTimer); clearTimeout(arrivalTimer); closeOverlay(); requestAnimationFrame(placeAtEntrance); }
  requestAnimationFrame(loop);
  initializeInteriorTap(app,{room,scene,getPosition:()=>position,setPosition:p=>{position=p;renderPlayer();updateNearby();},canMove,isBlocked,getObstacles:()=>(mode==="concourse"?[map,machine,gates,booth]:[board]),getMargins:()=>({}),speed:MOVE_SPEED,pressed:pressed});
  return { start, closeOverlay,openHelp,requestExit:()=>!paying&&!traveling };
}
