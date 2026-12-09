export function isTypingControl(element){return Boolean(element?.matches('input,textarea,select,[contenteditable="true"],[contenteditable=""]')||element?.isContentEditable);}
export function blocksMapSpace(element){
  if(!element)return false;
  if(element.closest('[hidden],[inert],[aria-hidden="true"]')||!element.getClientRects().length)return false;
  if(isTypingControl(element))return true;
  return element.matches('button,a');
}
export function encounterDistance(rect,point){return Math.hypot(point.x-Math.max(rect.left,Math.min(point.x,rect.right)),point.y-Math.max(rect.top,Math.min(point.y,rect.bottom)));}
export function pickEncounter(candidates,point,getBounds,range=58){
  const nearby=candidates.map(element=>({element,distance:encounterDistance(getBounds(element),point)})).filter(x=>x.distance<=range);
  // A passing NPC must not steal a building's doorway prompt.
  nearby.sort((a,b)=>Number(a.element.dataset.encounter==='passerby')-Number(b.element.dataset.encounter==='passerby')||a.distance-b.distance);
  return nearby[0]?.element||null;
}
