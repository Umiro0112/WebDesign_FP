// Shared, text-free street furniture drawn entirely with SVG geometry.
const NS='http://www.w3.org/2000/svg';
export function initializeStreetDecor(app){
  const map=app.querySelector('[data-map-world]');if(!map||map.querySelector('[data-street-decor]'))return;
  const layer=(name,markup)=>{const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 2500 1800');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.classList.add('street-decor',name);svg.dataset.streetDecor=name;svg.innerHTML=markup;map.append(svg);return svg;};
  const vertical=[760,1620],horizontal=[520,1120];
  const paving=vertical.flatMap(x=>[x-42,x+120].map(left=>`<rect x="${left}" y="0" width="42" height="1800" fill="#c5c3ad"/>`)).join('')+horizontal.flatMap(y=>[y-42,y+120].map(top=>`<rect x="0" y="${top}" width="2500" height="42" fill="#c5c3ad"/>`)).join('');
  const crossings=vertical.flatMap(x=>horizontal.map(y=>`<g class="street-crossing"><rect x="${x-3}" y="${y-3}" width="126" height="126" fill="#d7d1c4"/>${[0,1,2,3,4,5].map(i=>`<rect x="${x+6+i*19}" y="${y-57}" width="12" height="31" rx="1"/><rect x="${x+6+i*19}" y="${y+146}" width="12" height="31" rx="1"/><rect x="${x-57}" y="${y+6+i*19}" width="31" height="12" rx="1"/><rect x="${x+146}" y="${y+6+i*19}" width="31" height="12" rx="1"/>`).join('')}</g>`)).join('');
  layer('street-surface',paving+crossings);
  const defs=`<defs>
  <g id="street-lamp"><ellipse cy="5" rx="19" ry="7" fill="#394c3b" opacity=".14"/><ellipse class="street-night-glow" cx="19" cy="-70" rx="38" ry="28" fill="#ffe9a0"/><path d="M0 0V-76Q0-89 17-89H28" fill="none" stroke="#48544c" stroke-width="6"/><rect x="-7" y="-9" width="14" height="13" rx="3" fill="#687565" stroke="#48544c" stroke-width="2"/><path d="M12-91h24l-4 12H16Z" fill="#647161" stroke="#48544c" stroke-width="2"/><rect x="17" y="-80" width="14" height="4" rx="2" class="street-lamp-bulb"/></g>
  <g id="street-pole"><ellipse cy="5" rx="16" ry="6" fill="#394c3b" opacity=".16"/><path d="M0 2V-103" stroke="#6e6956" stroke-width="8"/><path d="M-23-82H23M-18-96H18" stroke="#5d6253" stroke-width="5"/><path d="M-16-87v-9M16-87v-9M-11-101v-7M11-101v-7" stroke="#bbc5ba" stroke-width="5"/><path d="M-4-25H4M-4-19H4" stroke="#d6c9a8" stroke-width="4"/></g>
  <g id="street-signal"><ellipse cy="6" rx="17" ry="6" fill="#394c3b" opacity=".14"/><path d="M0 3V-76" stroke="#566058" stroke-width="6"/><rect x="-13" y="-102" width="26" height="65" rx="7" fill="#46534b" stroke="#354239" stroke-width="2"/><circle cx="0" cy="-89" r="7" fill="#654e43"/><circle cx="0" cy="-70" r="7" fill="#6d6546"/><circle cx="0" cy="-51" r="7" fill="#405f4e"/><circle class="street-signal-red" cy="-89" r="6" fill="#d97760"/><circle class="street-signal-amber" cy="-70" r="6" fill="#e3c06b"/><circle class="street-signal-green" cy="-51" r="6" fill="#8cc799"/></g>
  <g id="street-bench"><ellipse cy="10" rx="48" ry="12" fill="#394c3b" opacity=".12"/><path d="M-33-9V12M33-9V12" stroke="#536156" stroke-width="6"/><rect x="-44" y="-28" width="88" height="23" rx="4" fill="#ae8c65" stroke="#705e49" stroke-width="2"/><path d="M-41-20h82M-41-12h82" stroke="#d1b38a" stroke-width="3"/><path d="M-47-7h94l-4 16h-86Z" fill="#bfa078" stroke="#705e49" stroke-width="2"/><path d="M-35 1H35M-45-13V1M45-13V1" stroke="#536156" stroke-width="3"/></g>
  <g id="street-planter"><ellipse cy="9" rx="36" ry="10" fill="#394c3b" opacity=".12"/><path d="M-34-12h68l-5 27h-58Z" fill="#b39477" stroke="#806d56" stroke-width="2"/><path d="M-32-4H32" stroke="#d4b99b" stroke-width="3"/><rect x="-36" y="-16" width="72" height="8" rx="3" fill="#bca386" stroke="#806d56" stroke-width="2"/><g fill="#6e8c65" stroke="#566f50" stroke-width="2"><circle cx="-23" cy="-24" r="15"/><circle cy="-29" r="18"/><circle cx="23" cy="-23" r="15"/></g><g fill="#b5c897"><circle cx="-20" cy="-28" r="5"/><circle cx="4" cy="-34" r="6"/><circle cx="23" cy="-24" r="4"/></g></g>
  <g id="street-bin"><ellipse cy="5" rx="18" ry="7" fill="#394c3b" opacity=".13"/><rect x="-14" y="-34" width="28" height="37" rx="5" fill="#788b7b" stroke="#53665a" stroke-width="2"/><ellipse cy="-34" rx="16" ry="6" fill="#97aa91" stroke="#53665a" stroke-width="2"/><rect x="-9" y="-27" width="18" height="6" rx="2" fill="#45584c"/><path d="M-8-15V-3M0-15V-3M8-15V-3" stroke="#a1b29b" stroke-width="2"/></g>
  <g id="street-bike"><ellipse cy="8" rx="48" ry="9" fill="#394c3b" opacity=".1"/><g fill="none" stroke-width="3"><g stroke="#69766a"><path d="M-29 5v-36q0-9 8-9t8 9V5M15 5v-36q0-9 8-9t8 9V5"/></g><g stroke="#465b51"><circle cx="-29" cy="-8" r="17"/><circle cx="30" cy="-8" r="17"/><path d="M-29-8l18-25 14 25h-32M3-8l19-28 8 28M-11-33l-3-8M-21-41h15M22-36l-3-10h11"/></g><path d="M-29-8l18-25 14 25h-32M3-8l19-28" stroke="#b78464"/></g></g>
  </defs>`;
  // Small grounded footprints for poles; full occupied space for low furniture.
  // Keep these in map coordinates, independent of camera position and zoom.
  const footprints={pole:[-7,-11,14,20],lamp:[-9,-11,18,20],signal:[-8,-12,16,21],bench:[-47,-28,94,41],planter:[-38,-44,76,60],bin:[-16,-40,32,45],bike:[-48,-47,96,58]};
  const solids=[];
  const uses=(id,points)=>points.map(([x,y,phase=0])=>{const [dx,dy,width,height]=footprints[id];solids.push({id,x:x+dx,y:y+dy,width,height});return `<use href="#street-${id}" x="${x}" y="${y}" ${id==='signal'?`data-traffic-axis="${phase===-9?'horizontal':'vertical'}"`:''}/>`;}).join('');
  const wires='<path d="M700 344Q707 640 700 944T700 1574" fill="none" stroke="#566052" stroke-width="1.5" opacity=".25"/>';
  layer('street-furniture',defs+wires+
    uses('pole',[[716,440],[716,1040],[716,1670]])+
    uses('lamp',[[925,450],[1785,450],[925,1005],[1785,1005],[925,1630],[1785,1645]])+
    uses('signal',[[733,510],[907,671,-9],[1593,510],[1767,671,-9],[733,1110],[907,1271,-9],[1593,1110],[1767,1271,-9]])+
    uses('bench',[[620,325],[1498,1485]])+
    uses('planter',[[605,430],[2340,460],[685,1320],[2390,1690]])+
    uses('bin',[[674,332],[1529,1525]])+
    uses('bike',[[1455,360],[1920,1695]]));
  for(const solid of solids){
    const footprint=document.createElement('div');footprint.className='street-collider';footprint.dataset.obstacle='';footprint.dataset.streetSolid=solid.id;footprint.setAttribute('aria-hidden','true');
    Object.assign(footprint.style,{left:solid.x+'px',top:solid.y+'px',width:solid.width+'px',height:solid.height+'px'});map.append(footprint);
  }
}
