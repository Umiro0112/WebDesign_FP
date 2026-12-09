// Keep one decoded drawing surface. Replacing SVG mask URLs every frame can
// briefly drop the tint in mobile browsers while the next image is decoded.
export function parseTint(value){const parts=String(value).match(/[\d.]+/g)?.map(Number);return parts?.length>=3?[parts[0],parts[1],parts[2],parts[3]??1]:[0,0,0,0];}
export function blendTint(from,to,progress){const t=Math.max(0,Math.min(1,progress));return from.map((v,i)=>v+(to[i]-v)*t);}
export function drawNightFrame(ctx,{width,height,ratio=1,color,bounds,holes=[]}){
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
  ctx.fillStyle=`rgba(${color.slice(0,3).map(Math.round).join(',')},${color[3]})`;ctx.fillRect(0,0,width,height);
  if(!bounds||!holes.length||!color[3])return;
  ctx.save();ctx.beginPath();ctx.rect(bounds.x,bounds.y,bounds.width,bounds.height);ctx.clip();ctx.globalCompositeOperation='destination-out';
  for(const h of holes){if(h.type==='window'){ctx.fillStyle='#000';ctx.fillRect(h.x,h.y,h.width,h.height);}else{const g=ctx.createRadialGradient(h.x,h.y,0,h.x,h.y,h.radius);g.addColorStop(0,'#000');g.addColorStop(.3,'#000');g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.beginPath();ctx.arc(h.x,h.y,h.radius,0,Math.PI*2);ctx.fill();}}
  ctx.restore();
}
export function initializeNightLighting(app){
  const world=app.querySelector('[data-scene="map"]'),veil=app.querySelector('.day-phase-veil');if(!world||!veil)return;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
  canvas.className='night-light-canvas';canvas.setAttribute('aria-hidden','true');veil.append(canvas);
  let previous='',last=0,target=veil.style.backgroundColor,from=parseTint(target),to=from,changedAt=0;
  const round=n=>Math.round(n*2)/2;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  function render(now){requestAnimationFrame(render);if(now-last<33)return;last=now;
    if(!app.querySelector('[data-screen="game"].is-active')){previous='';return;}
    const duration=reduced.matches?0:2000;
    let color=blendTint(from,to,duration?(now-changedAt)/duration:1);
    if(target!==veil.style.backgroundColor){from=color;target=veil.style.backgroundColor;to=parseTint(target);changedAt=now;color=duration?from:to;}
    const v=veil.getBoundingClientRect(),width=Math.round(v.width),height=Math.round(v.height);if(!width||!height)return;
    const ratio=Math.min(devicePixelRatio||1,1.5),holes=[];
    const active=['dusk','night'].includes(app.dataset.dayPhase)&&!world.hidden&&world.getClientRects().length;
    const modal=[...app.querySelectorAll('[role="dialog"],dialog[open]')].some(el=>el.getClientRects().length);
    let bounds=null;
    if(active&&!modal){const b=world.getBoundingClientRect();bounds={x:b.x-v.x,y:b.y-v.y,width:b.width,height:b.height};
      for(const pane of world.querySelectorAll('.facade-window')){const r=pane.getBoundingClientRect();if(r.right<b.left||r.left>b.right||r.bottom<b.top||r.top>b.bottom)continue;holes.push({type:'window',x:round(r.x-v.x+1),y:round(r.y-v.y+1),width:round(Math.max(0,r.width-2)),height:round(Math.max(0,r.height-2))});}
      for(const source of world.querySelectorAll('use[href="#street-lamp"],[data-traffic-axis]')){const m=source.getScreenCTM();if(!m)continue;const lamp=source.getAttribute('href')==='#street-lamp',y=lamp?-78:({red:-89,amber:-70,green:-51}[source.dataset.light]);if(y===undefined)continue;const p=new DOMPoint(Number(source.getAttribute('x'))+(lamp?24:0),Number(source.getAttribute('y'))+y).matrixTransform(m),radius=(lamp?46:20)*Math.hypot(m.a,m.b);if(p.x+radius<b.left||p.x-radius>b.right||p.y+radius<b.top||p.y-radius>b.bottom)continue;holes.push({type:'halo',x:round(p.x-v.x),y:round(p.y-v.y),radius:round(radius)});}
    }
    color=color.map(n=>Math.round(n*10000)/10000);
    const key=JSON.stringify([width,height,ratio,color,bounds,holes]);if(key===previous)return;previous=key;
    const w=Math.round(width*ratio),h=Math.round(height*ratio);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    drawNightFrame(ctx,{width,height,ratio,color,bounds,holes});
    veil.dataset.lightingRenderer='canvas';
  }
  requestAnimationFrame(render);
}
