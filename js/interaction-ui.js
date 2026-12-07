export function initializeInteractionUI(app) {
  function formatSpaceKey(kbd) {
    if (kbd.dataset.spaceFormatted || kbd.textContent.trim().toLowerCase() !== "space") return;
    kbd.dataset.spaceFormatted = "true";
    kbd.classList.add("space-key");
    kbd.setAttribute("aria-label", "Space key");
    kbd.innerHTML = '<span aria-hidden="true"></span>';

    const parent = kbd.parentElement;
    const actionLabel = parent?.querySelector(":scope > [data-interaction-label]");
    if (actionLabel && actionLabel.compareDocumentPosition(kbd) & Node.DOCUMENT_POSITION_FOLLOWING) parent.append(actionLabel);
    kbd.insertAdjacentHTML("beforebegin", '<span class="key-lead">Press</span>');
    kbd.insertAdjacentHTML("afterend", '<span class="key-to">to</span>');
  }

  function scan(root = app) {
    if (root.matches?.("kbd")) formatSpaceKey(root);
    root.querySelectorAll?.("kbd").forEach(formatSpaceKey);
  }

  scan();
  new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) scan(node);
  }))).observe(app, { childList: true, subtree: true });
}

export function initializeInteriorExits(app, { onExit }) {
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
    prompt.innerHTML = '<kbd>Space</kbd><span>leave</span>';
    room.append(prompt);
    return { scene, room, player, entrance, overlay, prompt };
  }).filter(Boolean);

  function update(config) {
    const { scene, room, player, entrance, overlay, prompt } = config;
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
      prompt.style.top = `${playerRect.top - roomRect.top - 8}px`;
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
