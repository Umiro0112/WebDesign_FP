import {WORLD,verticalRoads,horizontalRoads,buildingLayout,residentialBuildings} from './world-layout.js?v=tasks-64';
const NS='http://www.w3.org/2000/svg';
export function residentialFacade(building,language,index){
  const {width:w,height:h}=building,colors={Japanese:['#d8d1bf','#797e75','#6b756b'],Spanish:['#e7c9a6','#bd7856','#647367'],French:['#ddd5c3','#687985','#65756a'],German:['#d9ccb4','#986a57','#697766'],Chinese:['#d2d4cd','#7a8c87','#657571']},[wall,roof,trim]=colors[language]||colors.Japanese;
  const pitched=['Spanish','French','German'].includes(language),top=pitched?50:22;
  let art=`<ellipse cx="${w/2}" cy="${h-8}" rx="${w/2-4}" ry="7" fill="#354d3822"/><rect x="9" y="${top}" width="${w-18}" height="${h-top-18}" rx="2" fill="${wall}" stroke="${trim}" stroke-width="3"/>`;
  art+=pitched?`<path d="M3 ${top}L${w*.22} 9H${w*.78}L${w-3} ${top}Z" fill="${roof}" stroke="${trim}" stroke-width="3"/>`:`<rect x="4" y="12" width="${w-8}" height="15" fill="${roof}"/><rect x="${w*.65}" y="1" width="${w*.2}" height="12" fill="${trim}"/>`;
  const floors=Math.max(2,Math.floor((h-top-65)/85)),cols=Math.max(2,Math.floor(w/85)),cell=(w-32)/cols,row=(h-top-70)/floors;
  for(let y=0;y<floors;y++)for(let x=0;x<cols;x++){const wx=16+x*cell+cell*.2,wy=top+18+y*row,ww=cell*.6,wh=row*.52;art+=`<rect class="facade-window" x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="#a2bab8" stroke="${trim}" stroke-width="3"/><path d="M${wx+ww/2} ${wy}v${wh}" stroke="${trim}" stroke-width="2"/>`;if(['Japanese','Spanish','French'].includes(language))art+=`<path d="M${wx-5} ${wy+wh+3}h${ww+10}m-${ww+10} 7h${ww+10}" stroke="${trim}" stroke-width="2"/>`;}
  art+=`<rect x="${w*.5-18}" y="${h-63}" width="36" height="45" fill="${index%2?'#8d8273':'#7c9288'}" stroke="${trim}" stroke-width="2"/><circle cx="${w*.5+10}" cy="${h-40}" r="2" fill="#d8c99b"/><rect x="4" y="${h-18}" width="${w-8}" height="8" fill="#b6b4a5"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" xmlns="${NS}">${art}</svg>`;
}
export function initializeNeighborhood(app){
  const map=app.querySelector('[data-map-world]');if(!map)return;
  Object.assign(map.style,{width:WORLD.width+'px',height:WORLD.height+'px'});map.dataset.layout='expanded-neighborhood';
  map.querySelectorAll('.map-road,.map-park,.map-tree').forEach(el=>el.remove());
  for(const [axis,positions]of [['vertical',verticalRoads],['horizontal',horizontalRoads]])for(const at of positions){const road=document.createElement('div');road.className='map-road map-road-'+axis;road.style[axis==='vertical'?'left':'top']=at+'px';road.setAttribute('aria-hidden','true');map.prepend(road);}
  for(const b of buildingLayout){const element=map.querySelector(`[data-encounter="${b.id}"]`);Object.assign(element.style,{left:b.x+'px',top:b.y+'px',width:b.width+'px',height:b.height+'px'});}
  const residences=residentialBuildings.map(b=>{const element=document.createElement('div');element.className='residential-building';element.dataset.obstacle='';element.dataset.decorativeBuilding=b.id;element.setAttribute('aria-hidden','true');Object.assign(element.style,{left:b.x+'px',top:b.y+'px',width:b.width+'px',height:b.height+'px'});map.append(element);return element;});
  // Low-contrast paving links the shop fronts without widening the roads.
  const paving=document.createElementNS(NS,'svg');paving.classList.add('neighborhood-paving');paving.setAttribute('viewBox',`0 0 ${WORLD.width} ${WORLD.height}`);paving.setAttribute('aria-hidden','true');
  paving.innerHTML=buildingLayout.map(b=>`<rect x="${b.x-12}" y="${b.y+b.height+10}" width="${b.width+24}" height="42" rx="10" fill="#d4d0b7" opacity=".58"/>`).join('')+'<rect x="2390" y="1585" width="690" height="110" rx="45" fill="#c9c4ab" opacity=".5"/><rect x="3340" y="1605" width="600" height="170" rx="18" fill="#c9c4ab" opacity=".48"/>';map.prepend(paving);
  let previous;function render(){const language=app.dataset.learningLanguage||'Japanese';if(previous===language)return;previous=language;residences.forEach((element,i)=>{element.innerHTML=residentialFacade(residentialBuildings[i],language,i);});}
  render();new MutationObserver(render).observe(app,{attributes:true,attributeFilter:['data-learning-language']});
}
