import { sceneFrame as requestAnimationFrame } from "./scene-time.js?v=pause-18";
export function initializeInteractionUI(app) {
  const media=matchMedia('(pointer:coarse), (max-width:64rem)');
  const labels={Japanese:['タップ','長押し'],Spanish:['Toca','Mantén pulsado'],French:['Toucher','Maintenir'],German:['Tippen','Gedrückt halten'],Chinese:['点击','长按']};
  function formatSpaceKey(kbd) {
    if(!kbd.dataset.spaceFormatted){
      if(kbd.textContent.trim().toLowerCase()!=='space')return;
      kbd.dataset.spaceFormatted='true';kbd.classList.add('space-key');kbd.setAttribute('aria-label','Space key');kbd.innerHTML='<span aria-hidden="true"></span>';
      const parent=kbd.parentElement,actionLabel=parent?.querySelector(':scope > [data-interaction-label]');
      if(actionLabel&&actionLabel.compareDocumentPosition(kbd)&Node.DOCUMENT_POSITION_FOLLOWING)parent.append(actionLabel);
      kbd.insertAdjacentHTML('beforebegin','<span class="key-lead">Press</span><span class="tap-hint" data-locale-ignore></span>');
      kbd.insertAdjacentHTML('afterend','<span class="key-to">to</span>');
    }
    const parent=kbd.parentElement,hint=parent.querySelector(':scope > .tap-hint');
    const hold=parent.matches('[data-food-action],[data-karaoke-mic-action]')||parent.dataset.holdProxy==='true';
    if(hold)parent.dataset.touchHold='true';else delete parent.dataset.touchHold;
    const text=(labels[app.dataset.learningLanguage]||labels.Japanese)[hold?1:0];if(hint&&hint.textContent!==text)hint.textContent=text;
  }
  function scan(root=app){if(root.matches?.('kbd'))formatSpaceKey(root);root.querySelectorAll?.('kbd').forEach(formatSpaceKey);}
  function sync(){app.dataset.inputMode=media.matches?'touch':'keyboard';scan();}
  sync();media.addEventListener('change',sync);
  new MutationObserver(records=>{for(const record of records){if(record.type==='attributes'){sync();continue;}const target=record.target.nodeType===Node.ELEMENT_NODE?record.target:record.target.parentElement;scan(target?.closest?.('button')||target||app);}}).observe(app,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['data-learning-language']});
}

export function initializeInteriorDialogueTriggers(app, { onTalk }) {
  const labels = { Japanese: "話す", Spanish: "Hablar", French: "Parler", German: "Sprechen", Chinese: "对话" };
  const configs = [
    ["restaurant", ".restaurant-room", "[data-restaurant-player]", "[data-restaurant-staff]", "[data-restaurant-overlay]"],
    ["market", "[data-market-room]", "[data-market-player]", "[data-market-staff]", "[data-market-overlay]"],
    ["venue", "[data-venue-room]", "[data-venue-player]", "[data-venue-staff]", "[data-venue-overlay]"],
    ["hotel", "[data-hotel-room]", "[data-hotel-player]", ".hotel-staff", "[data-hotel-overlay]"],
    ["mall", "[data-mall-room]", "[data-mall-player]", "[data-mall-staff]", "[data-mall-overlay]"],
    ["karaoke", "[data-karaoke-room]", "[data-karaoke-player]", ".karaoke-staff", "[data-karaoke-overlay]"],
  ].map(([name, roomSelector, playerSelector, staffSelector, overlaySelector]) => {
    const scene = app.querySelector(`[data-scene="${name}"]`);
    const room = scene?.querySelector(roomSelector);
    const player = scene?.querySelector(playerSelector);
    const staff = scene?.querySelector(staffSelector);
    const overlay = scene?.querySelector(overlaySelector);
    if (!scene || !room || !player || !staff) return null;
    const prompt = document.createElement("button");
    prompt.type = "button";
    prompt.className = "scene-talk-prompt";
    prompt.hidden = true;
    prompt.innerHTML = '<kbd>Space</kbd><span></span>';
    room.append(prompt);
    return { name, scene, room, player, staff, overlay, prompt };
  }).filter(Boolean);
  let venueId = null;
  let talked = false;

  function activeSceneName() {
    if (["cafe", "bookstore", "pharmacy"].includes(venueId)) return "venue";
    if (venueId === "shopping-mall") return "mall";
    return venueId;
  }

  function update(config) {
    const { scene, room, player, staff, overlay, prompt } = config;
    const restaurantSeatAction = config.name === "restaurant" || config.name === "market" || (config.name === "venue" && (room.classList.contains("venue-pharmacy") || room.classList.contains("venue-cafe") || room.classList.contains("venue-bookstore")));
    const unavailable = scene.hidden || restaurantSeatAction || config.name !== activeSceneName() || (talked && config.name !== "mall") || !staff.getClientRects().length || (overlay && !overlay.hidden) || app.dataset.practiceOpen === "true" || app.dataset.inventoryOpen === "true";
    prompt.querySelector(":scope > span:last-child").textContent = labels[app.dataset.learningLanguage] || labels.Japanese;
    if (unavailable) { prompt.hidden = true; return; }
    const roomRect = room.getBoundingClientRect();
    const playerRect = player.getBoundingClientRect();
    const staffRect = staff.getBoundingClientRect();
    const point = { x: playerRect.left + playerRect.width / 2, y: playerRect.top + playerRect.height / 2 };
    const nearestX = Math.max(staffRect.left, Math.min(point.x, staffRect.right));
    const nearestY = Math.max(staffRect.top, Math.min(point.y, staffRect.bottom));
    prompt.hidden = Math.hypot(point.x - nearestX, point.y - nearestY) > 130;
    if (!prompt.hidden) {
      prompt.style.left = `${point.x - roomRect.left}px`;
      const head=(player.querySelector('.player-avatar-art')||player).getBoundingClientRect();
      prompt.style.top = `${Math.max(prompt.offsetHeight+8,head.top-roomRect.top-8)}px`;
    }
  }
  function updateAll() { configs.forEach(update); }
  function talk() {
    const active = configs.find((config) => !config.prompt.hidden);
    if (!active || (talked && active.name !== "mall")) return false;
    talked = active.name !== "mall"; updateAll(); onTalk?.(); return true;
  }
  configs.forEach((config) => config.prompt.addEventListener("click", talk));
  document.addEventListener("keydown", (event) => {
    if (event.code !== "Space" || event.repeat || event.target.matches("input, textarea, select")) return;
    updateAll();
    if (!configs.some((config) => !config.prompt.hidden)) return;
    event.preventDefault(); event.stopImmediatePropagation(); talk();
  }, true);
  function tick() { updateAll(); requestAnimationFrame(tick); }
  requestAnimationFrame(tick);
  return { prepare(nextVenue) { venueId = nextVenue; talked = false; updateAll(); } };
}

export function initializeInteriorExits(app, { onExit }) {
  const labels = { Japanese: "出る", Spanish: "Salir", French: "Sortir", German: "Verlassen", Chinese: "离开" };
  const configs = [
    ["restaurant", ".restaurant-room", "[data-restaurant-player]", ".restaurant-entrance", "[data-restaurant-overlay]"],
    ["market", "[data-market-room]", "[data-market-player]", ".market-entrance", "[data-market-overlay]"],
    ["venue", "[data-venue-room]", "[data-venue-player]", ".venue-entrance", "[data-venue-overlay]"],
    ["station", "[data-station-room]", "[data-station-player]", ".station-entrance", "[data-station-overlay]"],
    ["hotel", "[data-hotel-room]", "[data-hotel-player]", ".hotel-entrance", "[data-hotel-overlay]"],
    ["mall", "[data-mall-room]", "[data-mall-player]", ".mall-entrance", "[data-mall-overlay]"],
    ["karaoke", "[data-karaoke-room]", "[data-karaoke-player]", ".karaoke-entrance", "[data-karaoke-overlay]"],
  ].map(([name, roomSelector, playerSelector, entranceSelector, overlaySelector]) => {
    const scene = app.querySelector(`[data-scene="${name}"]`);
    const room = scene?.querySelector(roomSelector);
    const player = scene?.querySelector(playerSelector);
    const entrance = scene?.querySelector(entranceSelector);
    const overlay = scene?.querySelector(overlaySelector);
    if (!scene || !room || !player || !entrance) return null;
    const prompt = document.createElement("button");
    prompt.type = "button";
    prompt.className = "scene-exit-prompt";
    prompt.hidden = true;
    prompt.innerHTML = '<kbd>Space</kbd><span></span>';
    room.append(prompt);
    return { scene, room, player, entrance, overlay, prompt };
  }).filter(Boolean);

  function update(config) {
    const { scene, room, player, entrance, overlay, prompt } = config;
    prompt.querySelector(":scope > span:last-child").textContent = labels[app.dataset.learningLanguage] || labels.Japanese;
    const entranceVisible = getComputedStyle(entrance).display !== "none";
    const unavailable = scene.hidden || !entranceVisible || (overlay && !overlay.hidden) || app.dataset.inventoryOpen === "true";
    if (unavailable) { prompt.hidden = true; return; }
    const roomRect = room.getBoundingClientRect();
    const playerRect = player.getBoundingClientRect();
    const entranceRect = entrance.getBoundingClientRect();
    const point = { x: playerRect.left + playerRect.width / 2, y: playerRect.top + playerRect.height / 2 };
    const nearestX = Math.max(entranceRect.left, Math.min(point.x, entranceRect.right));
    const nearestY = Math.max(entranceRect.top, Math.min(point.y, entranceRect.bottom));
    prompt.hidden = Math.hypot(point.x - nearestX, point.y - nearestY) > 90;
    if (!prompt.hidden) {
      prompt.style.left = `${point.x - roomRect.left}px`;
      const head=(player.querySelector('.player-avatar-art')||player).getBoundingClientRect();
      prompt.style.top = `${Math.max(prompt.offsetHeight+8,head.top-roomRect.top-8)}px`;
    }
  }

  function updateAll() { configs.forEach(update); }
  configs.forEach((config) => {
    config.prompt.addEventListener("click", onExit);
    [config.scene, config.room, config.player, config.entrance, config.overlay].filter(Boolean).forEach((element) => {
      new MutationObserver(() => update(config)).observe(element, { attributes: true, attributeFilter: ["style", "class", "hidden"] });
    });
  });
  document.addEventListener("keydown", (event) => {
    if (event.code !== "Space" || event.repeat || event.target.matches("input, textarea, select")) return;
    updateAll();
    const active = configs.find((config) => !config.prompt.hidden);
    if (!active) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    onExit();
  }, true);
  window.addEventListener("resize", updateAll);
  function keepCurrentSceneSynced() { updateAll(); requestAnimationFrame(keepCurrentSceneSynced); }
  requestAnimationFrame(keepCurrentSceneSynced);
  return { update: updateAll };
}
