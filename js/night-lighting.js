// Cut light sources out of the night tint; keep the rest of the scene shaded.
export function initializeNightLighting(app) {
  const world=app.querySelector('[data-scene="map"]');
  let previous='',last=0;
  function render(now) {
    requestAnimationFrame(render);
    if(now-last<33)return;
    last=now;
    const veil=app.querySelector('.day-phase-veil');
    if(!veil)return;
    const active=['dusk','night'].includes(app.dataset.dayPhase)&&!world.hidden&&world.getClientRects().length&&app.querySelector('[data-screen="game"].is-active');
    const modal=[...app.querySelectorAll('[role="dialog"],dialog[open]')].some(el=>el.getClientRects().length);
    if(!active||modal){if(previous){veil.style.maskImage='';previous='';}return;}
    const bounds=world.getBoundingClientRect(),parts=[];
    for(const pane of world.querySelectorAll('.facade-window')){
      const r=pane.getBoundingClientRect();
      if(r.right<bounds.left||r.left>bounds.right||r.bottom<bounds.top||r.top>bounds.bottom)continue;
      parts.push(`<rect x="${r.x+1}" y="${r.y+1}" width="${Math.max(0,r.width-2)}" height="${Math.max(0,r.height-2)}" rx="1" fill="black"/>`);
    }
    for(const source of world.querySelectorAll('use[href="#street-lamp"],[data-traffic-axis]')){
      const m=source.getScreenCTM();if(!m)continue;
      const lamp=source.getAttribute('href')==='#street-lamp',y=lamp?-78:({red:-89,amber:-70,green:-51}[source.dataset.light]);
      if(y===undefined)continue;
      const p=new DOMPoint(Number(source.getAttribute('x'))+(lamp?24:0),Number(source.getAttribute('y'))+y).matrixTransform(m);
      const radius=(lamp?46:20)*Math.hypot(m.a,m.b);
      parts.push(`<circle cx="${p.x}" cy="${p.y}" r="${radius}" fill="url(#halo)"/>`);
    }
    const key=[innerWidth,innerHeight,bounds.x,bounds.y,bounds.width,bounds.height,...parts].join('|');
    if(key===previous)return;previous=key;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${innerWidth}" height="${innerHeight}"><defs><radialGradient id="halo"><stop offset="0" stop-color="black"/><stop offset=".3" stop-color="black"/><stop offset="1" stop-color="white"/></radialGradient><clipPath id="map"><rect x="${bounds.x}" y="${bounds.y}" width="${bounds.width}" height="${bounds.height}"/></clipPath></defs><rect width="100%" height="100%" fill="white"/><g clip-path="url(#map)">${parts.join('')}</g></svg>`;
    veil.style.maskImage=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }
  requestAnimationFrame(render);
}
