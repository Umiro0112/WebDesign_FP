import {findWalkPath} from './walk-path.js?v=mobile-66';
import { sceneTime as performance, sceneFrame as requestAnimationFrame } from "./scene-time.js?v=pause-18";
import {initializeStreetLife} from './street-life.js?v=neighbors-88';
import {WORLD} from './world-layout.js?v=world-63';
import {blocksMapSpace,isTypingControl,encounterDistance,pickEncounter} from './map-interaction.js?v=entry-60';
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
  Japanese: { restaurant: "ラーメン店に入る", market: "コンビニに入る", bookstore: "書店に入る", pharmacy: "薬局に入る", cafe: "喫茶店に入る", karaoke: "カラオケに入る", "shopping-mall": "ショッピングモールに入る", hotel: "ホテルに入る", station: "駅に入る", passerby: "話しかける" },
  Spanish: { restaurant: "Entrar al restaurante", market: "Entrar al mercado", bookstore: "Entrar a la librería", pharmacy: "Entrar a la farmacia", cafe: "Entrar al café", karaoke: "Entrar al karaoke", "shopping-mall": "Entrar al centro comercial", hotel: "Entrar al hotel", station: "Entrar a la estación", passerby: "Hablar" },
  French: { restaurant: "Entrer dans le restaurant", market: "Entrer dans le magasin", bookstore: "Entrer dans la librairie", pharmacy: "Entrer dans la pharmacie", cafe: "Entrer dans le café", karaoke: "Entrer au karaoké", "shopping-mall": "Entrer dans le centre commercial", hotel: "Entrer dans l’hôtel", station: "Entrer dans la gare", passerby: "Parler" },
  German: { restaurant: "Restaurant betreten", market: "Markt betreten", bookstore: "Buchhandlung betreten", pharmacy: "Apotheke betreten", cafe: "Café betreten", karaoke: "Karaoke betreten", "shopping-mall": "Einkaufszentrum betreten", hotel: "Hotel betreten", station: "Bahnhof betreten", passerby: "Sprechen" },
  Chinese: { restaurant: "进入餐馆", market: "进入便利店", bookstore: "进入书店", pharmacy: "进入药店", cafe: "进入咖啡店", karaoke: "进入卡拉OK", "shopping-mall": "进入商场", hotel: "进入酒店", station: "进入车站", passerby: "对话" },
};
const MAP_LABELS = {
  Japanese: { explore: "街を探索する", blocked: "この先には進めません", interact: "調べる" },
  Spanish: { explore: "Explora el barrio", blocked: "El camino está bloqueado", interact: "Interactuar" },
  French: { explore: "Explorer le quartier", blocked: "Le passage est bloqué", interact: "Interagir" },
  German: { explore: "Erkunde das Viertel", blocked: "Der Weg ist versperrt", interact: "Interagieren" },
  Chinese: { explore: "探索街区", blocked: "此路不通", interact: "互动" },
};

const START_POSITION = WORLD.start;
const MOVE_SPEED = 228;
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
  let walkPath=[];
  const targetMarker=document.createElement("div");targetMarker.className="walk-target";targetMarker.hidden=true;mapWorld?.append(targetMarker);
  function cancelWalk(){walkPath=[];targetMarker.hidden=true;}
  let previousTime = performance.now();
  let worldScale = 1;
  let camera = { x: 0, y: 0 };

  if (!viewport || !mapWorld || !player || !playerBody || !prompt || !status) {
    return { interact() {}, reset() {}, updateNearbyEncounter() {} };
  }
  const streetLife=initializeStreetLife(mapWorld);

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
    const language = app.dataset.learningLanguage || "Japanese";
    const mapCopy = MAP_LABELS[language] || MAP_LABELS.Japanese;
    nearbyEncounter = pickEncounter(encounters,position,getElementBounds);
    prompt.hidden = !nearbyEncounter;

    if (nearbyEncounter) {
      const label = INTERACTION_LABELS[language]?.[nearbyEncounter.dataset.encounter] ?? mapCopy.interact;
      const isPerson = nearbyEncounter.dataset.encounter === "passerby";
      const action=isPerson ? label : ({ Japanese: "入る", Spanish: "Entrar", French: "Entrer", German: "Eintreten", Chinese: "进入" }[language] || "入る");
      if(promptLabel.textContent!==action)promptLabel.textContent=action;
      if(status.textContent!==label)status.textContent = label;
    } else {
      if(status.textContent!==mapCopy.explore)status.textContent = mapCopy.explore;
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
    if (!moved && !nearbyEncounter && (deltaX || deltaY)) status.textContent = (MAP_LABELS[app.dataset.learningLanguage] || MAP_LABELS.Japanese).blocked;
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
    if (!prompt.hidden) {
      const halfPrompt = prompt.offsetWidth / 2 + 8;
      prompt.style.left = `${clamp(camera.x + position.x * worldScale, halfPrompt, viewport.clientWidth - halfPrompt)}px`;
      prompt.style.top = `${Math.max(prompt.offsetHeight + 8, camera.y + position.y * worldScale - 28 * worldScale)}px`;
    }
  }

  function interact(target) {
    updateNearbyEncounter();
    const selected=target&&encounters.includes(target)&&encounterDistance(getElementBounds(target),position)<=58?target:target?null:nearbyEncounter;
    if(selected&&!isPaused())onEncounter(selected.dataset.encounter,selected.dataset.passerbyId);
  }

  function animationLoop(time) {
    const elapsed = Math.min((time - previousTime) / 1000 || 0, 0.04);
    previousTime = time;

    if(isPaused()&&walkPath.length)cancelWalk();
    if(!isPaused()&&walkPath.length&&!pressedDirections.size){
      const target=walkPath[0],dx=target.x-position.x,dy=target.y-position.y,distance=Math.hypot(dx,dy),amount=Math.min(distance,MOVE_SPEED*elapsed);
      const before={...position};
      if(distance>1){const next={x:position.x+dx/distance*amount,y:position.y+dy/distance*amount};if(!isBlocked(next)){position=next;renderPosition();updateNearbyEncounter();}}
      if(distance<=amount+1){walkPath.shift();if(!walkPath.length)targetMarker.hidden=true;}
      else if(Math.hypot(position.x-before.x,position.y-before.y)<.01)cancelWalk();
    }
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

    const active=!viewport.hidden&&Boolean(app.querySelector('[data-screen="game"].is-active'))&&!app.querySelector('[data-journey-dialog][open]');
    streetLife.update(elapsed,{player:position,freezePeople:isPaused(),active});
    if(active&&!isPaused())updateNearbyEncounter();
    const target = getCameraTarget();
    const cameraProgress = 1 - Math.exp(-CAMERA_EASING * elapsed);
    camera.x += (target.x - camera.x) * cameraProgress;
    camera.y += (target.y - camera.y) * cameraProgress;
    renderCamera();
    requestAnimationFrame(animationLoop);
  }

  function beginMoving(direction, moveImmediately = false) {
    if (!VECTORS[direction] || isPaused()) return;
    if(!isTypingControl(document.activeElement))document.activeElement?.blur();
    if (moveImmediately && !pressedDirections.has(direction)) {
      moveBy(VECTORS[direction].x * 9.6, VECTORS[direction].y * 9.6);
    }
    cancelWalk();
    pressedDirections.add(direction);
  }

  function stopMoving(direction) {
    pressedDirections.delete(direction);
  }

  document.addEventListener("keydown", (event) => {
    if(isTypingControl(event.target))return;
    const direction = MOVE_KEYS[event.key];
    if (direction && !isPaused()) {
      event.preventDefault();
      beginMoving(direction, true);
      return;
    }

    const focusedElement = document.activeElement;
    const focusIsInteractive = blocksMapSpace(focusedElement);
    if (event.code === "Space" && !focusIsInteractive && !isPaused()) {
      event.preventDefault();
      if(event.repeat)return;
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

  viewport.addEventListener('click',event=>{
    if(isPaused()||!(matchMedia('(pointer:coarse)').matches||viewport.clientWidth<=1024))return;
    if(event.target.closest('.interaction-prompt,.mobile-controls,.map-status'))return;
    event.stopPropagation();
    const rect=mapWorld.getBoundingClientRect();
    let target={x:clamp((event.clientX-rect.left)/worldScale,18,mapWorld.offsetWidth-18),y:clamp((event.clientY-rect.top)/worldScale,18,mapWorld.offsetHeight-18)};
    const building=event.target.closest('[data-encounter]:not([data-encounter="passerby"])');
    if(building){const b=getElementBounds(building);target={x:(b.left+b.right)/2,y:b.bottom+player.offsetHeight/2+12};}
    pressedDirections.clear();document.activeElement?.blur();
    const width=mapWorld.offsetWidth,height=mapWorld.offsetHeight,hx=player.offsetWidth/2+6,hy=player.offsetHeight/2+6,rects=obstacles.map(getElementBounds);
    const blocked=p=>p.x-hx<0||p.x+hx>width||p.y-hy<0||p.y+hy>height||rects.some(r=>p.x+hx>r.left&&p.x-hx<r.right&&p.y+hy>r.top&&p.y-hy<r.bottom);
    walkPath=findWalkPath({start:position,target,width,height,blocked});
    targetMarker.hidden=!walkPath.length;if(walkPath.length){const end=walkPath.at(-1);targetMarker.style.left=end.x+'px';targetMarker.style.top=end.y+'px';}
  });
  window.addEventListener("blur", () => pressedDirections.clear());
  window.addEventListener("resize", () => {
    updateWorldScale();
    updateNearbyEncounter();
  });

  function reset() {
    cancelWalk();
    position = { ...START_POSITION };
    streetLife.reset();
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
  function returnToCenter(){cancelWalk();position={...START_POSITION};pressedDirections.clear();renderPosition();updateWorldScale();requestAnimationFrame(()=>{camera=getCameraTarget();renderCamera();updateNearbyEncounter();});}
  return { interact, reset, updateNearbyEncounter,returnToCenter };
}
