import {sceneFrame} from './scene-time.js?v=pause-18';
import {findWalkPath} from './walk-path.js?v=mobile-66';
export const usesTouchMovement=()=>matchMedia('(pointer:coarse), (max-width:64rem)').matches;
export function interiorBlocker(room,elements,{halfX=18,halfY=25}={}){
  const width=room.clientWidth,height=room.clientHeight;
  const shapes=elements.filter(Boolean).map(e=>{
    const guest=e.matches('.restaurant-local-guest'),round=guest||e.matches('.restaurant-stool');
    return round?{round:true,x:e.offsetLeft+(guest?0:e.offsetWidth/2),y:e.offsetTop+(guest?0:e.offsetHeight/2),radius:e.offsetWidth/2+Math.max(halfX,halfY)+(guest?0:4)}:{left:e.offsetLeft,top:e.offsetTop,right:e.offsetLeft+e.offsetWidth,bottom:e.offsetTop+e.offsetHeight};
  });
  return p=>p.x-halfX<8||p.y-halfY<8||p.x+halfX>width-8||p.y+halfY>height-8||shapes.some(r=>r.round?Math.hypot(p.x-r.x,p.y-r.y)<r.radius:p.x+halfX>r.left&&p.x-halfX<r.right&&p.y+halfY>r.top&&p.y-halfY<r.bottom);
}
export function initializeInteriorTap(app,{room,scene,getPosition,setPosition,canMove,isBlocked,getObstacles,getMargins=()=>({}),speed,pressed}){
  const marker=document.createElement('div');marker.className='walk-target interior-walk-target';marker.hidden=true;room.append(marker);
  let path=[],previous=0,signature='';
  const stamp=()=>room.className+':'+room.clientWidth+':'+room.clientHeight;
  const clear=()=>{path=[];marker.hidden=true;};
  const available=()=>!scene.hidden&&app.dataset.gamePaused!=='true'&&!app.dataset.practiceOpen&&!app.dataset.inventoryOpen&&canMove();
  function ensurePosition(){
    if(scene.hidden||!room.clientWidth||!canMove())return;
    const p=getPosition(),margin=getMargins(),hx=margin.halfX??18,hy=margin.halfY??25;
    const base={x:Math.max(hx+8,Math.min(room.clientWidth-hx-8,p.x)),y:Math.max(hy+8,Math.min(room.clientHeight-hy-8,p.y))};
    let safe=!isBlocked(base)?base:null;
    for(let r=8;!safe&&r<Math.max(room.clientWidth,room.clientHeight);r+=8)for(let n=0;n<24;n++){const q={x:base.x+Math.cos(n*Math.PI/12)*r,y:base.y+Math.sin(n*Math.PI/12)*r};if(!isBlocked(q)){safe=q;break;}}
    if(safe&&(safe.x!==p.x||safe.y!==p.y))setPosition(safe);
  }
  room.addEventListener('click',event=>{
    if(!usesTouchMovement()||!available())return;
    if(event.target.closest('[data-hold-control]')){clear();return;}
    const button=event.target.closest('button');
    if(button?.querySelector('kbd')){clear();return;}
    ensurePosition();
    const elements=getObstacles(),fixture=elements.find(e=>e?.contains(event.target));
    if(fixture){const p=getPosition(),x=Math.max(fixture.offsetLeft,Math.min(p.x,fixture.offsetLeft+fixture.offsetWidth)),y=Math.max(fixture.offsetTop,Math.min(p.y,fixture.offsetTop+fixture.offsetHeight));if(Math.hypot(p.x-x,p.y-y)<=70){clear();return;}}
    event.preventDefault();event.stopPropagation();pressed.clear();document.activeElement?.blur();
    const rect=room.getBoundingClientRect(),target={x:(event.clientX-rect.left)*room.clientWidth/rect.width,y:(event.clientY-rect.top)*room.clientHeight/rect.height};
    path=findWalkPath({start:getPosition(),target,width:room.clientWidth,height:room.clientHeight,step:16,blocked:interiorBlocker(room,elements,getMargins())});
    signature=stamp();marker.hidden=!path.length;if(path.length){const end=path.at(-1);marker.style.left=end.x+'px';marker.style.top=end.y+'px';}
  },true);
  room.addEventListener('pointerdown',event=>{if(event.target.closest('button:has(kbd)'))clear();},true);
  document.addEventListener('keydown',event=>{if(/^(Arrow(Up|Down|Left|Right)|[wasdWASD])$/.test(event.key))clear();});
  window.addEventListener('resize',()=>{clear();sceneFrame(ensurePosition);});
  function tick(now){const dt=Math.min((now-previous)/1000||0,.04);previous=now;if(path.length){if(!available()||pressed.size||signature!==stamp())clear();else{const p=getPosition(),end=path[0],dx=end.x-p.x,dy=end.y-p.y,d=Math.hypot(dx,dy),amount=Math.min(d,speed*dt);if(d<=1){path.shift();}else{const next={x:p.x+dx/d*amount,y:p.y+dy/d*amount};if(isBlocked(next))clear();else{setPosition(next);if(d<=amount+1)path.shift();}}if(!path.length)marker.hidden=true;}}sceneFrame(tick);}
  sceneFrame(tick);return {clear};
}
