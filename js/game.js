const MOVE_KEYS = {
  ArrowUp: "up", w: "up", W: "up",
  ArrowDown: "down", s: "down", S: "down",
  ArrowLeft: "left", a: "left", A: "left",
  ArrowRight: "right", d: "right", D: "right",
};

const VECTORS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const INTERACTION_LABELS = {
  restaurant: "Enter the restaurant",
  market: "Enter the market",
  bookstore: "Enter the bookstore",
  pharmacy: "Enter the pharmacy",
  cafe: "Enter the café",
  karaoke: "Enter karaoke",
  "shopping-mall": "Enter the shopping mall",
  hotel: "Enter the hotel",
  station: "Enter the station",
  passerby: "Talk to the passerby",
};

const START_POSITION = { x: 1680, y: 900 };
const MOVE_SPEED = 285;
const CAMERA_EASING = 9;

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

export function initializeGame(app, { onEncounter, isPaused }) {
  const viewport = app.querySelector(".game-world");
  const mapWorld = app.querySelector("[data-map-world]");
  const player = app.querySelector(".player");
  const playerBody = player?.querySelector("span");
  const prompt = app.querySelector(".interaction-prompt");
  const promptLabel = app.querySelector("[data-interaction-label]");
  const status = app.querySelector("[data-map-status]");
  const obstacles = [...(mapWorld?.querySelectorAll("[data-obstacle]") ?? [])];
  const encounters = [...(mapWorld?.querySelectorAll("[data-encounter]") ?? [])];
  const pressedDirections = new Set();
  let position = { ...START_POSITION };
  let nearbyEncounter = null;
  let previousTime = performance.now();
  let worldScale = 1;
  let camera = { x: 0, y: 0 };

  if (!viewport || !mapWorld || !player || !playerBody || !prompt || !status) {
    return { interact() {}, reset() {}, updateNearbyEncounter() {} };
  }

  function getWorldScale() {
    if (viewport.clientWidth < 600) return 0.6;
    if (viewport.clientWidth < 900) return 0.72;
    return 0.85;
  }

  function updateWorldScale() {
    worldScale = getWorldScale();
    mapWorld.style.setProperty("--world-scale", worldScale);
  }

  function renderPosition() {
    player.style.setProperty("--player-x", `${position.x}px`);
    player.style.setProperty("--player-y", `${position.y}px`);
  }

  function getElementBounds(element) {
    return {
      left: element.offsetLeft,
      top: element.offsetTop,
      right: element.offsetLeft + element.offsetWidth,
      bottom: element.offsetTop + element.offsetHeight,
    };
  }

  function isBlocked(nextPosition) {
    const halfWidth = player.offsetWidth / 2 + 6;
    const halfHeight = player.offsetHeight / 2 + 6;
    const mapWidth = mapWorld.offsetWidth;
    const mapHeight = mapWorld.offsetHeight;

    if (
      nextPosition.x - halfWidth < 0 ||
      nextPosition.x + halfWidth > mapWidth ||
      nextPosition.y - halfHeight < 0 ||
      nextPosition.y + halfHeight > mapHeight
    ) {
      return true;
    }

    return obstacles.some((obstacle) => {
      const rect = getElementBounds(obstacle);
      return (
        nextPosition.x + halfWidth > rect.left &&
        nextPosition.x - halfWidth < rect.right &&
        nextPosition.y + halfHeight > rect.top &&
        nextPosition.y - halfHeight < rect.bottom
      );
    });
  }

  function distanceTo(rect, point) {
    const nearestX = Math.max(rect.left, Math.min(point.x, rect.right));
    const nearestY = Math.max(rect.top, Math.min(point.y, rect.bottom));
    return Math.hypot(point.x - nearestX, point.y - nearestY);
  }

  function updateNearbyEncounter() {
    let closest = null;
    let closestDistance = Infinity;

    encounters.forEach((encounter) => {
      const distance = distanceTo(getElementBounds(encounter), position);
      if (distance < closestDistance) {
        closest = encounter;
        closestDistance = distance;
      }
    });

    nearbyEncounter = closestDistance <= 58 ? closest : null;
    prompt.hidden = !nearbyEncounter;

    if (nearbyEncounter) {
      const label = INTERACTION_LABELS[nearbyEncounter.dataset.encounter] ?? "Interact";
      promptLabel.textContent = label;
      status.textContent = `${label} — press E`;
    } else {
      status.textContent = "Explore the neighborhood";
    }
  }

  function moveBy(deltaX, deltaY) {
    let moved = false;
    const nextX = { x: position.x + deltaX, y: position.y };
    const nextY = { x: position.x, y: position.y + deltaY };

    if (deltaX && !isBlocked(nextX)) {
      position.x = nextX.x;
      moved = true;
    }

    if (deltaY) {
      nextY.x = position.x;
      if (!isBlocked(nextY)) {
        position.y = nextY.y;
        moved = true;
      }
    }

    renderPosition();
    updateNearbyEncounter();
    if (!moved && !nearbyEncounter && (deltaX || deltaY)) status.textContent = "That path is blocked";
  }

  function getCameraTarget() {
    const viewportWidth = viewport.clientWidth;
    const viewportHeight = viewport.clientHeight;
    const scaledMapWidth = mapWorld.offsetWidth * worldScale;
    const scaledMapHeight = mapWorld.offsetHeight * worldScale;
    const minimumX = Math.min(0, viewportWidth - scaledMapWidth);
    const minimumY = Math.min(0, viewportHeight - scaledMapHeight);

    return {
      x: clamp(viewportWidth / 2 - position.x * worldScale, minimumX, 0),
      y: clamp(viewportHeight / 2 - position.y * worldScale, minimumY, 0),
    };
  }

  function renderCamera() {
    mapWorld.style.setProperty("--camera-x", `${camera.x}px`);
    mapWorld.style.setProperty("--camera-y", `${camera.y}px`);
  }

  function interact() {
    if (nearbyEncounter && !isPaused()) onEncounter(nearbyEncounter.dataset.encounter);
  }

  function animationLoop(time) {
    const elapsed = Math.min((time - previousTime) / 1000 || 0, 0.04);
    previousTime = time;

    if (!isPaused() && pressedDirections.size) {
      const vector = [...pressedDirections].reduce(
        (result, direction) => ({
          x: result.x + VECTORS[direction].x,
          y: result.y + VECTORS[direction].y,
        }),
        { x: 0, y: 0 },
      );
      const length = Math.hypot(vector.x, vector.y) || 1;
      moveBy((vector.x / length) * MOVE_SPEED * elapsed, (vector.y / length) * MOVE_SPEED * elapsed);
    }

    const target = getCameraTarget();
    const cameraProgress = 1 - Math.exp(-CAMERA_EASING * elapsed);
    camera.x += (target.x - camera.x) * cameraProgress;
    camera.y += (target.y - camera.y) * cameraProgress;
    renderCamera();
    requestAnimationFrame(animationLoop);
  }

  function beginMoving(direction, moveImmediately = false) {
    if (!VECTORS[direction] || isPaused()) return;
    if (moveImmediately && !pressedDirections.has(direction)) {
      moveBy(VECTORS[direction].x * 12, VECTORS[direction].y * 12);
    }
    pressedDirections.add(direction);
  }

  function stopMoving(direction) {
    pressedDirections.delete(direction);
  }

  document.addEventListener("keydown", (event) => {
    const direction = MOVE_KEYS[event.key];
    if (direction && !isPaused()) {
      event.preventDefault();
      beginMoving(direction, true);
      return;
    }

    const focusedElement = document.activeElement;
    const focusIsInteractive = focusedElement?.matches("button, a, input, textarea, select");
    if ((event.key === "e" || event.key === "E" || (event.key === "Enter" && !focusIsInteractive)) && !isPaused()) {
      event.preventDefault();
      interact();
    }
  });

  document.addEventListener("keyup", (event) => {
    const direction = MOVE_KEYS[event.key];
    if (direction) stopMoving(direction);
  });

  app.querySelectorAll("[data-direction]").forEach((button) => {
    const direction = button.dataset.direction;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      moveBy(VECTORS[direction].x * 20, VECTORS[direction].y * 20);
      beginMoving(direction);
      button.setPointerCapture?.(event.pointerId);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
      button.addEventListener(eventName, () => stopMoving(direction));
    });
    button.addEventListener("click", (event) => {
      if (event.detail === 0) moveBy(VECTORS[direction].x * 20, VECTORS[direction].y * 20);
    });
  });

  window.addEventListener("blur", () => pressedDirections.clear());
  window.addEventListener("resize", () => {
    updateWorldScale();
    updateNearbyEncounter();
  });

  function reset() {
    position = { ...START_POSITION };
    pressedDirections.clear();
    updateWorldScale();
    renderPosition();
    requestAnimationFrame(() => {
      camera = getCameraTarget();
      renderCamera();
      updateNearbyEncounter();
    });
  }

  updateWorldScale();
  renderPosition();
  requestAnimationFrame(animationLoop);
  return { interact, reset, updateNearbyEncounter };
}
