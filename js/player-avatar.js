// Presentation only: existing player spans retain their collision dimensions.
export function avatarDirection(dx,dy){return Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';}
export function initializePlayerAvatars(app){
 for(const body of app.querySelectorAll('.player-avatar')){
  const player=body.parentElement;let previous=null,timer;
  const read=()=>{const style=player.style;const x=[...style].find(k=>/^--(?:.*-)?player-x$/.test(k));const y=[...style].find(k=>/^--(?:.*-)?player-y$/.test(k));return x&&y?{x:parseFloat(style.getPropertyValue(x)),y:parseFloat(style.getPropertyValue(y))}:null;};
  previous=read();player.dataset.facing='down';
  new MutationObserver(()=>{const next=read();if(!next)return;if(previous){const dx=next.x-previous.x,dy=next.y-previous.y,distance=Math.hypot(dx,dy);if(distance>.1&&distance<80){player.dataset.facing=avatarDirection(dx,dy);player.classList.add('avatar-is-moving');clearTimeout(timer);timer=setTimeout(()=>player.classList.remove('avatar-is-moving'),150);}}previous=next;}).observe(player,{attributes:true,attributeFilter:['style']});
 }
}
