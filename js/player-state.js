const KEY = "neighborhood-player-stats-v1";
const clamp = (value) => Math.max(0, Math.min(100, value));
export const DAY_SECONDS = 360;
export const JOURNEY_SECONDS = DAY_SECONDS * 21;
// Rounded spring-equinox reference times (local civil time), not live forecasts.
// Tokyo: NAOJ eco.mtk.nao.ac.jp/koyomi/dni/2026/s1303.html.en
// Other cities: timeanddate.com/sun/{spain/madrid,france/paris,germany/berlin,china/beijing}?month=3&year=2026
export const springCities = {
  Japanese: { city: "東京", sunrise: 5.75, sunset: 17.92 },
  Spanish: { city: "Madrid", sunrise: 7.25, sunset: 19.42 },
  French: { city: "Paris", sunrise: 6.83, sunset: 19.08 },
  German: { city: "Berlin", sunrise: 6.08, sunset: 18.33 },
  Chinese: { city: "北京", sunrise: 6.25, sunset: 18.42 },
};
export function journeyClock(journey) {
  const city = springCities[journey.language] || springCities.Japanese;
  const hour = Math.round(((8 + journey.elapsed / DAY_SECONDS * 24) % 24) * 1e6) / 1e6 % 24;
  const phase = hour < city.sunrise || hour >= city.sunset + .75 ? "night" : hour >= city.sunset - .75 ? "dusk" : hour < 12 ? "morning" : "day";
  return { ...city, hour, phase, day: Math.floor(journey.elapsed / DAY_SECONDS) + 1 };
}
function depletionRates(journey) {
  const clock = journeyClock(journey), daylight = clock.sunset - .75 - clock.sunrise, dusk = 1.5, night = 24 - daylight - dusk;
  const foodWeight = clock.phase === "night" ? 1.6 : clock.phase === "dusk" ? 1.2 : 1;
  const moodWeight = clock.phase === "night" ? 1.8 : clock.phase === "dusk" ? 1.3 : 1;
  return { food: 80 * 24 / (DAY_SECONDS * (daylight + dusk * 1.2 + night * 1.6)) * foodWeight, mood: 24 * 24 / (DAY_SECONDS * (daylight + dusk * 1.3 + night * 1.8)) * moodWeight };
}
export const stateLabels = {
  Japanese: { money: "所持金", fullness: "満腹度", mood: "気分", insufficient: "所持金が足りません。会話を練習するとコインがもらえます。", reward: "会話ボーナス", reading: "読書", wait: "この本は少し時間を置いてから、また読みましょう。", used: "使用しました。", read: "読む", use: "使う", cancel: "キャンセル", discard: "捨てる", ask: "このアイテムを使いますか？", askBook: "この本を読みますか？", unavailable: "このアイテムは使用できません。" },
  Spanish: { money: "Monedas", fullness: "Saciedad", mood: "Ánimo", insufficient: "No tienes suficientes monedas. Practica conversaciones para ganar más.", reward: "Conversación", reading: "Lectura", wait: "Espera un poco antes de volver a leer este libro.", used: "Objeto utilizado.", read: "Leer", use: "Usar", cancel: "Cancelar", discard: "Descartar", ask: "¿Usar este objeto?", askBook: "¿Leer este libro?", unavailable: "Este objeto no se puede usar." },
  French: { money: "Pièces", fullness: "Satiété", mood: "Humeur", insufficient: "Pas assez de pièces. Pratiquez des conversations pour en gagner.", reward: "Conversation", reading: "Lecture", wait: "Attendez un peu avant de relire ce livre.", used: "Objet utilisé.", read: "Lire", use: "Utiliser", cancel: "Annuler", discard: "Jeter", ask: "Utiliser cet objet ?", askBook: "Lire ce livre ?", unavailable: "Cet objet ne peut pas être utilisé." },
  German: { money: "Münzen", fullness: "Sättigung", mood: "Stimmung", insufficient: "Nicht genug Münzen. Übe Gespräche, um Münzen zu verdienen.", reward: "Gespräch", reading: "Lesen", wait: "Warte etwas, bevor du dieses Buch erneut liest.", used: "Gegenstand benutzt.", read: "Lesen", use: "Benutzen", cancel: "Abbrechen", discard: "Wegwerfen", ask: "Diesen Gegenstand benutzen?", askBook: "Dieses Buch lesen?", unavailable: "Dieser Gegenstand ist nicht benutzbar." },
  Chinese: { money: "货币", fullness: "饱腹值", mood: "心情", insufficient: "货币不足。完成对话练习可以赚取货币。", reward: "对话奖励", reading: "阅读", wait: "稍等一会儿再读这本书吧。", used: "已使用物品。", read: "阅读", use: "使用", cancel: "取消", discard: "丢弃", ask: "是否使用该物品？", askBook: "是否阅读这本书？", unavailable: "该物品暂时无法使用。" },
};

export const STARTING_MONEY=700;

export function createPlayerState({ storage, now = () => Date.now() } = {}) {
  let saved;
  try { saved = JSON.parse(storage?.getItem(KEY) || "null"); } catch { /* New player. */ }
  const number = (value, fallback) => typeof value === "number" && Number.isFinite(value) ? value : fallback;
  const initialJourney = () => ({ runStartedAt:0, elapsed: 0, active: false, paused:false, pausedAt:null, status: "ready", language: "Japanese", lastAt: now(), acknowledged: false });
  const journey = { ...initialJourney(), ...(saved?.journey || {}) };
  journey.elapsed = Math.max(0, number(journey.elapsed, 0)); journey.lastAt = number(journey.lastAt, now());
  const state = { money: Math.max(0, Math.floor(number(saved?.money, STARTING_MONEY))), fullness: clamp(number(saved?.fullness, 80)), mood: clamp(number(saved?.mood, 75)), rewards: saved?.rewards || {}, reads: saved?.reads || {}, journey, updatedAt:number(saved?.updatedAt,0) };
  const listeners = new Set(); let notice = () => {}, pendingSleep=null;
  function persist() { state.updatedAt = now(); try { storage?.setItem(KEY, JSON.stringify(state)); } catch { /* Retain in memory. */ } }
  function emit() { listeners.forEach((listener) => listener({ ...state })); }
  function advance(seconds) {
    let remaining = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
    if (!state.journey.active || state.journey.paused || !["running", "endless"].includes(state.journey.status)) return;
    while (remaining > .000001) {
      const clock = journeyClock(state.journey), { sunrise, sunset, hour } = clock;
      const nextHour = [sunrise, 12, sunset - .75, sunset + .75, 24].find((h) => h > hour + .000001) || 24;
      const toBoundary = Math.max(.00001, (nextHour - hour) / 24 * DAY_SECONDS);
      const toFinish = state.journey.status === "running" ? Math.max(0, JOURNEY_SECONDS - state.journey.elapsed) : Infinity;
      const rates = depletionRates(state.journey);
      const chunk = Math.min(remaining, toBoundary, toFinish);
      const toEmpty = Math.min(state.fullness / rates.food, state.mood / rates.mood);
      if (state.journey.status === "running" && toEmpty <= chunk + .000001) {
        state.fullness = clamp(state.fullness - rates.food * toEmpty); state.mood = clamp(state.mood - rates.mood * toEmpty);
        state.journey.elapsed += toEmpty; state.journey.status = "failed"; state.journey.active = false; state.journey.acknowledged = false; break;
      }
      state.fullness = clamp(state.fullness - rates.food * chunk); state.mood = clamp(state.mood - rates.mood * chunk);
      state.journey.elapsed += chunk; remaining -= chunk;
      if (state.journey.status === "running" && state.journey.elapsed >= JOURNEY_SECONDS - .000001) {
        state.journey.elapsed = JOURNEY_SECONDS; state.journey.status = "won"; state.journey.active = false; state.journey.acknowledged = false; break;
      }
      if (state.journey.status === "endless" && state.fullness === 0 && state.mood === 0) { state.journey.elapsed += remaining; break; }
    }
  }
  function sync() {
    if (!state.journey.active || state.journey.paused) return;
    const time = now(), seconds = Math.max(0, (time - state.journey.lastAt) / 1000);
    state.journey.lastAt = Math.max(time, state.journey.lastAt); advance(seconds); persist(); emit();
  }
  function canPlay() { sync(); return !state.journey.paused && !["failed", "won"].includes(state.journey.status) && (state.journey.status === "ready" || state.journey.active); }
  function change(fullness, mood) { if (!canPlay()) return false; state.fullness = clamp(state.fullness + fullness); state.mood = clamp(state.mood + mood); persist(); emit(); return true; }
  function canAfford(amount) { return Number.isFinite(amount) && amount >= 0 && state.money >= Math.ceil(amount); }
  function afford(amount) { if (!canPlay()) return false; if (canAfford(amount)) return true; notice("insufficient"); return false; }
  function spend(amount) { if (!afford(amount)) return false; state.money -= Math.ceil(amount); persist(); emit(); return true; }
  function purchase(amount, deliver, mood = 0) {
    if (!afford(amount) || !deliver()) return false;
    state.money -= Math.ceil(amount); state.mood = clamp(state.mood + mood); persist(); emit(); return true;
  }
  function reward(key, amount = 20, cooldown = 60000) {
    if (!canPlay()) return false;
    const time = now(); if (time - (state.rewards[key] ?? -Infinity) < cooldown) return false;
    state.rewards[key] = time; state.money += amount; persist(); emit(); notice("reward", amount); return true;
  }
  function consume(item) {
    if (!canPlay()) return false;
    if (item.type === "book") {
      const time = now(); if (time - (state.reads[item.id] ?? -Infinity) < 120000) { notice("wait"); return false; }
      state.reads[item.id] = time; change(0, 20); notice("reading", 20); return true;
    }
    if (item.type === "drink") { change(4, 3); return true; }
    if (item.type === "medicine") { change(0, 4); return true; }
    if (item.type !== "food" && item.type !== "ramen") return false;
    state.journey.lastFoodAt=state.journey.elapsed;
    const meal = item.type === "ramen" || /bento|curry|noodle|yakisoba|fried-rice/.test(item.id);
    const snack = /chips|cookie|candy|chocolate|edamame|ice-cream|ice-pop/.test(item.id);
    change(meal ? 40 : snack ? 10 : 22, 3); return true;
  }
  function beginSleep(){
    if(!canPlay()||!state.journey.active)return {ok:false,reason:'inactive'};
    if(pendingSleep)return {ok:false,reason:'busy'};
    const day=Math.floor(state.journey.elapsed/DAY_SECONDS);
    const usage=state.journey.sleepUsage?.day===day?state.journey.sleepUsage:{day,count:0};
    if(usage.count>=3)return {ok:false,reason:'limit'};
    state.journey.sleepUsage={day,count:usage.count+1};
    const night=journeyClock(state.journey).phase==='night';
    pendingSleep=Object.freeze({ok:true,night,count:usage.count+1,target:night?(day+1)*DAY_SECONDS:state.journey.elapsed+DAY_SECONDS/12});
    persist();emit();return pendingSleep;
  }
  function finishSleep(plan){
    if(plan!==pendingSleep||!pendingSleep)return false;
    if(!canPlay()){pendingSleep=null;return false;}
    pendingSleep=null;state.mood=clamp(state.mood+(plan.night?30:12));
    advance(Math.max(0,plan.target-state.journey.elapsed));state.journey.lastAt=now();persist();emit();return true;
  }
  return { snapshot: () => ({ ...state, journey: { ...state.journey } }), canAfford, afford, spend, purchase, reward, consume, change, canPlay, sync, beginSleep, finishSleep,
    cancelSleep(plan){if(pendingSleep===plan)pendingSleep=null;},
    acceptExternal(value) {
      if (!value?.journey || !Number.isFinite(value.journey.elapsed) || !Number.isFinite(value.updatedAt) || !Number.isFinite(value.money) || !Number.isFinite(value.fullness) || !Number.isFinite(value.mood)) return;
      const incomingRun=number(value.journey.runStartedAt,0),currentRun=number(state.journey.runStartedAt,0);
      // A delayed background tab must not rewind this trip or overwrite a restart.
      if(incomingRun<currentRun||incomingRun===currentRun&&(value.updatedAt<state.updatedAt||value.journey.elapsed<state.journey.elapsed))return;
      Object.assign(state,value,{money:Math.max(0,Math.floor(value.money)),fullness:clamp(value.fullness),mood:clamp(value.mood),journey:{...value.journey,runStartedAt:incomingRun}});emit();
    },
    startJourney(language) { sync(); if (["failed", "won"].includes(state.journey.status)) return false; state.journey.language = language; state.journey.status = state.journey.status === "endless" ? "endless" : "running"; state.journey.active = true; state.journey.lastAt = now(); persist(); emit(); return true; },
    setPaused(value) { if (!state.journey.active || !["running","endless"].includes(state.journey.status) || state.journey.paused === value) return false; if (value) { sync(); if (!state.journey.active) return false; state.journey.paused=true;state.journey.pausedAt=now(); } else { const duration=Math.max(0,now()-(state.journey.pausedAt??now()));for(const values of [state.rewards,state.reads])for(const key of Object.keys(values))values[key]+=duration;state.journey.paused=false;state.journey.pausedAt=null;state.journey.lastAt=now(); } persist();emit();return true; },
    stopJourney() { pendingSleep=null; state.journey.acknowledged = true; sync(); state.journey.active = false; state.journey.paused=false; state.journey.pausedAt=null; state.journey.acknowledged = true; persist(); emit(); },
    restartJourney(language) { pendingSleep=null; Object.assign(state, { money:STARTING_MONEY, fullness:80, mood:75, rewards:{}, reads:{}, journey:{ ...initialJourney(), runStartedAt:Math.max(now(),number(state.journey.runStartedAt,0)+1), language, status:"running", active:true } }); storage?.removeItem?.("neighborhood-item-inventory"); persist(); emit(); },
    continueJourney() { if (state.journey.status !== "won") return false; state.journey.status = "endless"; state.journey.active = true; state.journey.acknowledged = true; state.journey.lastAt = now(); persist(); emit(); return true; },
    tick(seconds) { advance(seconds); persist(); emit(); },
    save: persist, subscribe(listener) { listeners.add(listener); listener({ ...state }); return () => listeners.delete(listener); }, setNotice(callback) { notice = callback; } };
}
let storage;
try { if (typeof localStorage !== "undefined") storage = localStorage; } catch { /* Browser privacy mode. */ }
export const playerState = createPlayerState({ storage });
if (typeof window !== "undefined") window.addEventListener("storage", (event) => { if (event.key !== KEY || !event.newValue) return; try { playerState.acceptExternal(JSON.parse(event.newValue)); } catch { /* Ignore an invalid external save. */ } });

export function initializePlayerHUD(app) {
  const header = app.querySelector(".game-header-actions");
  const hud = document.createElement("section"); hud.className = "player-stats";
  hud.innerHTML = `<div class="wallet"><span aria-hidden="true">◈</span><strong data-player-money>${STARTING_MONEY}</strong></div>${["fullness", "mood"].map((key) => `<div class="stat-meter"><label data-stat-label="${key}"></label><div class="stat-track" role="progressbar" data-stat-bar="${key}" aria-valuemin="0" aria-valuemax="100"><i></i></div><span data-stat-value="${key}"></span></div>`).join("")}`;
  header.prepend(hud);
  const toast = document.createElement("div"); toast.className = "player-state-notice"; toast.hidden = true; toast.setAttribute("role", "status"); app.querySelector('[data-screen="game"]').append(toast);
  const labels = () => stateLabels[app.dataset.learningLanguage] || stateLabels.Japanese;
  let toastTimer;
  function render(state) {
    const copy = labels(); hud.setAttribute("aria-label", copy.money); hud.querySelector(".wallet").setAttribute("aria-label", `${copy.money} ${state.money}`); hud.querySelector("[data-player-money]").textContent = String(state.money);
    for (const key of ["fullness", "mood"]) {
      const value = Math.round(state[key]), bar = hud.querySelector(`[data-stat-bar="${key}"]`);
      hud.querySelector(`[data-stat-label="${key}"]`).textContent = copy[key]; hud.querySelector(`[data-stat-value="${key}"]`).textContent = String(value);
      bar.setAttribute("aria-label", copy[key]); bar.setAttribute("aria-valuenow", String(value)); bar.querySelector("i").style.width = `${state[key]}%`; bar.classList.toggle("is-low", value < 20);
    }
  }
  playerState.subscribe(render);
  playerState.setNotice((key, amount) => { clearTimeout(toastTimer); toast.textContent = `${labels()[key]}${amount ? ` +${amount}${key === "reward" ? " ◈" : ""}` : ""}`; toast.hidden = false; toastTimer = setTimeout(() => { toast.hidden = true; }, 2800); });
  new MutationObserver(() => render(playerState.snapshot())).observe(app, { attributes:true, attributeFilter:["data-learning-language"] });
  // Replace old real-world currency symbols without altering inputs or prices.
  function fictionalCurrency(node) {
    if (node.nodeType === Node.TEXT_NODE) { const value = node.textContent.replace(/[¥￥]/g, "◈").replace(/(\d)円/g, "$1 ◈"); if (value !== node.textContent) node.textContent = value; }
    else if (node.nodeType === Node.ELEMENT_NODE && !node.matches("script,style,input,textarea")) [...node.childNodes].forEach(fictionalCurrency);
  }
  fictionalCurrency(app);
  new MutationObserver((records) => records.forEach((record) => record.type === "characterData" ? fictionalCurrency(record.target) : record.addedNodes.forEach(fictionalCurrency))).observe(app, { childList:true, subtree:true, characterData:true });
  setInterval(playerState.sync, 500);
  window.addEventListener("pagehide", playerState.sync); document.addEventListener("visibilitychange", playerState.sync);
}
