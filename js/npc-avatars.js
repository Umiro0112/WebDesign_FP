// Shared geometric people, with distinct silhouettes, uniforms and accessories.
export const npcProfiles={
 guide:{skin:'#d7a070',hair:'#473c31',shirt:'#d3a34f',pants:'#517489',style:'crop',accessory:'cap',accent:'#537f75'},
 resident:{skin:'#f1c9a2',hair:'#333d3a',shirt:'#a38cb8',pants:'#6b7c6e',style:'bob',accessory:'tote',accent:'#eee0ac'},
 regular:{skin:'#e1b18c',hair:'#b5b4a6',shirt:'#7d9472',pants:'#746456',style:'part',accessory:'glasses',accent:'#ded3b1'},
 restaurant:{skin:'#efbe8e',hair:'#4c3d30',shirt:'#f5e7c9',pants:'#515d64',style:'crop',accessory:'apron',accent:'#9c5949',hat:'bandana'},
 market:{skin:'#b9825c',hair:'#303c33',shirt:'#679e7b',pants:'#526678',style:'crop',accessory:'vest',accent:'#e6b76c'},
 bookstore:{skin:'#e6b99b',hair:'#79523d',shirt:'#e4d7b6',pants:'#6b7163',style:'curly',accessory:'glasses',accent:'#b98056'},
 pharmacy:{skin:'#f0cba8',hair:'#42372f',shirt:'#fbf5e6',pants:'#658483',style:'bob',accessory:'coat',accent:'#608e7a'},
 cafe:{skin:'#c9946b',hair:'#453a32',shirt:'#f2e5c6',pants:'#746858',style:'pony',accessory:'apron',accent:'#4a7c68'},
 hotel:{skin:'#e9bb98',hair:'#3e3732',shirt:'#4e647b',pants:'#4b5966',style:'part',accessory:'tie',accent:'#d5b66d'},
 station:{skin:'#d2a37b',hair:'#48423a',shirt:'#6387a1',pants:'#46596c',style:'crop',accessory:'cap',accent:'#3f5974'},
 mall:{skin:'#af7857',hair:'#403632',shirt:'#936e8c',pants:'#605f6b',style:'pony',accessory:'brooch',accent:'#ebd3a0'},
 karaoke:{skin:'#eac29e',hair:'#7a5146',shirt:'#8d79ac',pants:'#53677b',style:'curly',accessory:'headphones',accent:'#edbd6b'}
};
export const venueNpcRole=venue=>({pharmacy:'pharmacy',bookstore:'bookstore',cafe:'cafe'}[venue]||'bookstore');
export function npcArt(role){
 const p=npcProfiles[role]||npcProfiles.regular;
 const hair={crop:'M13 23Q10 3 31 2q21 0 21 22l-8-9-8 4-3-8-9 8-5-4z',bob:'M10 37V21Q9 1 32 1q23 0 23 20v16l-8-3V15l-9 4-8-8-14 10v16z',part:'M12 23Q9 2 31 2q23-1 22 24l-9-13-18 5 4-8-13 13z',pony:'M11 25Q9 3 31 2q21-2 22 22l-8-10-14 7-7-10-9 14z',curly:'M11 27Q4 17 13 12Q9 2 21 3q5-9 14-1 10-4 15 6 12 1 6 13l-6 7-6-13-10 6-7-9-10 9z'}[p.style];
 const extra={
 apron:`<path d="M24 37h17v20H21l3-20" fill="${p.accent}"/><path d="M25 49h13v6H25z" fill="#fff1c0" opacity=".55"/><path d="M25 39l-3-7m17 7l3-7" stroke="${p.accent}" stroke-width="3"/>`,
 vest:`<path d="M22 37l7 5v15H18zm20 0l-7 5v15h12z" fill="${p.accent}"/><rect x="35" y="44" width="8" height="5" rx="1" fill="#fcf5df"/>`,
 coat:`<path d="M22 36l8 8-5 16H17zm20 0l-8 8 5 16h8z" fill="#fffdf1" stroke="#bfcab9"/><path d="M23 43h6m-3-3v6" stroke="${p.accent}" stroke-width="2"/><rect x="36" y="48" width="7" height="6" fill="#d2e0ca"/>`,
 tie:`<path d="M26 36l6 6 6-6" fill="#fff6dc"/><path d="M32 40l3 4-2 10-4-10z" fill="${p.accent}"/><path d="M23 39v17m18-17v17" stroke="#394b61" stroke-width="2"/>`,
 brooch:`<path d="M25 35l7 8 7-8" fill="#f4ead8"/><circle cx="41" cy="42" r="3" fill="${p.accent}"/>`,
 tote:`<path d="M43 42q9-10 11 2" fill="none" stroke="${p.accent}" stroke-width="2"/><rect x="43" y="43" width="14" height="17" rx="3" fill="${p.accent}" stroke="#b7a16f"/>`,
 headphones:`<path d="M22 36q-6 13 9 15 15-2 10-15" fill="none" stroke="#41404d" stroke-width="3"/><rect x="21" y="37" width="6" height="9" rx="2" fill="${p.accent}"/><rect x="38" y="37" width="6" height="9" rx="2" fill="${p.accent}"/>`,
 glasses:`<rect x="23" y="39" width="17" height="18" rx="2" fill="${p.accent}"/><path d="M26 39v-5m11 5v-5" stroke="${p.accent}" stroke-width="2"/>`
 };
 const glasses=p.accessory==='glasses'?'<g fill="none" stroke="#46504b" stroke-width="1.5"><circle cx="24" cy="25" r="5"/><circle cx="40" cy="25" r="5"/><path d="M29 25h6m-16-1h-4m30 0h4"/></g>':'';
 const cap=p.accessory==='cap'?`<path d="M12 16Q11 2 32 2q21 0 20 14z" fill="${p.accent}" stroke="#465247"/><path d="M11 16h42l-7 5H18z" fill="#3e4b46"/><rect x="29" y="8" width="7" height="5" rx="1" fill="#e7c77f"/>`:p.hat==='bandana'?'<path d="M12 14q20-12 40 0v6q-20-8-40 0z" fill="#fbf3da"/><path d="M48 18l10 5-4-12" fill="#eee4c6"/>':'';
 return `<svg class="npc-avatar-art" viewBox="0 0 64 80" aria-hidden="true"><ellipse cx="32" cy="75" rx="18" ry="4" fill="#36483a" opacity=".18"/><g class="npc-leg npc-leg-left"><path d="M25 57v13" stroke="${p.pants}" stroke-width="8" stroke-linecap="round"/><path d="M22 70h8v5H18q-1-5 4-5" fill="#eee4ce" stroke="#525348"/></g><g class="npc-leg npc-leg-right"><path d="M39 57v13" stroke="${p.pants}" stroke-width="8" stroke-linecap="round"/><path d="M37 70h8q5 0 4 5H37z" fill="#eee4ce" stroke="#525348"/></g><g class="npc-upper">${p.style==='pony'?`<ellipse cx="51" cy="23" rx="7" ry="12" fill="${p.hair}"/>`:''}<path d="M22 40l-7 13m27-13l7 13" stroke="${p.skin}" stroke-width="8" stroke-linecap="round"/><path d="M22 35q10-5 20 0l6 23H16z" fill="${p.shirt}" stroke="#665849" stroke-width="1.3"/>${extra[p.accessory]||''}<path d="M28 32h8v7q-4 3-8 0" fill="${p.skin}"/><ellipse cx="32" cy="22" rx="21" ry="20" fill="${p.hair}"/><ellipse cx="13" cy="26" rx="4" ry="5" fill="${p.skin}"/><ellipse cx="51" cy="26" rx="4" ry="5" fill="${p.skin}"/><ellipse cx="32" cy="24" rx="18" ry="17" fill="${p.skin}"/><g class="npc-face"><ellipse cx="24" cy="25" rx="2" ry="2.8" fill="#354139"/><ellipse cx="40" cy="25" rx="2" ry="2.8" fill="#354139"/><path d="M29 33q3 3 6 0" fill="none" stroke="#80503e" stroke-width="1.4" stroke-linecap="round"/>${glasses}</g><path class="npc-fringe" d="${hair}" fill="${p.hair}"/><ellipse class="npc-back-hair" cx="32" cy="22" rx="20" ry="19" fill="${p.hair}"/>${cap}</g></svg>`;
}
export function initializeNpcAvatars(app){
 function paint(node,role){if(!node||node.dataset.npcRole===role)return;node.classList.add('npc-figure');node.dataset.npcRole=role;node.dataset.npcFacing='down';let body=node.querySelector(':scope > .npc-avatar-body');if(!body){body=node.querySelector(':scope > span')||document.createElement('span');body.classList.add('npc-avatar-body');if(!body.parentElement)node.prepend(body);}body.innerHTML=npcArt(role);}
 const assignments=[['[data-passerby-id="guide"]','guide'],['[data-passerby-id="resident"]','resident'],['[data-restaurant-staff]','restaurant'],['[data-market-staff]','market'],['.station-staff','station'],['.hotel-staff','hotel'],['[data-mall-staff]','mall'],['[data-restaurant-guest]','regular']];
 assignments.forEach(([selector,role])=>paint(app.querySelector(selector),role));
 const room=app.querySelector('[data-venue-room]'),staff=app.querySelector('[data-venue-staff]');
 function paintVenue(){paint(staff,venueNpcRole(room?.classList.contains('venue-pharmacy')?'pharmacy':room?.classList.contains('venue-cafe')?'cafe':'bookstore'));}
 paintVenue();if(room)new MutationObserver(paintVenue).observe(room,{attributes:true,attributeFilter:['class']});
 const desk=app.querySelector('.karaoke-desk');if(desk){const host=document.createElement('div');host.className='karaoke-counter-host';host.setAttribute('aria-hidden','true');desk.append(host);paint(host,'karaoke');}
 for(const node of app.querySelectorAll('.npc-figure')){
  if(['regular','mall','karaoke'].includes(node.dataset.npcRole))continue;
  let previous=null,timer;const read=()=>{const x=parseFloat(node.style.left),y=parseFloat(node.style.top);return{x:Number.isFinite(x)?x:node.offsetLeft,y:Number.isFinite(y)?y:node.offsetTop};};previous=read();
  new MutationObserver(()=>{const next=read(),dx=next.x-previous.x,dy=next.y-previous.y;previous=next;if(Math.hypot(dx,dy)<.1)return;node.dataset.npcFacing=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';node.classList.add('npc-is-moving');clearTimeout(timer);timer=setTimeout(()=>{node.classList.remove('npc-is-moving');if(!node.matches('.passerby'))node.dataset.npcFacing='down';},node.matches('.passerby')?180:950);}).observe(node,{attributes:true,attributeFilter:['style']});
 }
}
