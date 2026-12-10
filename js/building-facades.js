import {restaurantFor} from './restaurant-regions.js?v=neighbors-88';
// Small reusable vector storefronts: local architectural cues, no image assets.
const places={restaurant:[520,348,1],market:[546,273,0],bookstore:[286,429,2],pharmacy:[546,273,1],cafe:[293,390,2],karaoke:[299,449,2],'shopping-mall':[624,312,1],hotel:[312,468,3],station:[611,261,0]};
const themes={
  Japanese:{locale:'ja',enter:'入る',wall:'#ded6c2',trim:'#655a49',roof:'#69736c',glass:'#a3b8b0',accent:'#805144',labels:['一番ラーメン','722','青空書房','さくら薬局','喫茶ひなた','カラオケ星空','ひかりモール','ホテル青葉','青葉駅']},
  Spanish:{locale:'es',enter:'Entrar',wall:'#ead8b4',trim:'#96745b',roof:'#b96f51',glass:'#9db9b1',accent:'#9a5749',labels:[restaurantFor('Spanish').name,'ALIMENTACIÓN','LIBRERÍA','FARMACIA','CAFÉ','KARAOKE','CENTRO COMERCIAL','HOTEL','ESTACIÓN']},
  French:{locale:'fr',enter:'Entrer',wall:'#e2dac8',trim:'#827b69',roof:'#75818a',glass:'#a4bab9',accent:'#4d7063',labels:[restaurantFor('French').name,'ÉPICERIE','LIBRAIRIE','PHARMACIE','CAFÉ','KARAOKÉ','CENTRE COMMERCIAL','HÔTEL','GARE']},
  German:{locale:'de',enter:'Betreten',wall:'#ddd2be',trim:'#786953',roof:'#9a6453',glass:'#a6bbb3',accent:'#5d7868',labels:[restaurantFor('German').name,'MINIMARKT','BUCHHANDLUNG','APOTHEKE','CAFÉ','KARAOKE-BAR','EINKAUFSZENTRUM','HOTEL','BAHNHOF']},
  Chinese:{locale:'zh',enter:'进入',wall:'#d4d8d0',trim:'#65746e',roof:'#78857e',glass:'#91b6be',accent:'#a65243',labels:[restaurantFor('Chinese').name,'便利店','青空书店','药房','咖啡馆','星空KTV','购物中心','青叶酒店','青叶站']}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const box=(x,y,w,h,fill,stroke='#655f50',rx=1)=>`<rect x="${x}" y="${y}" width="${Math.max(1,w)}" height="${Math.max(1,h)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const line=(x,y,X,Y,color,width=2)=>`<path d="M${x} ${y}L${X} ${Y}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const text=(s,x,y,size,fill)=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="system-ui, sans-serif" font-weight="700" font-size="${size}" fill="${fill}">${esc(s)}</text>`;
const circle=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;

export function buildingFacade(kind,language){
  const t=themes[language]||themes.Japanese,[w,h,rows]=places[kind],label=t.labels[Object.keys(places).indexOf(kind)];
  const pane=(x,y,w,h,rx=1)=>box(x,y,w,h,t.glass,t.trim,rx).replace('<rect','<rect class="facade-window"');
  const asian=language==='Japanese'||language==='Chinese',wood=language==='Japanese'&&['restaurant','bookstore','cafe'].includes(kind);
  const modern=['market','shopping-mall'].includes(kind)||(asian&&['hotel','karaoke'].includes(kind))||language==='Chinese';
  const roofH=modern?22:language==='German'?Math.min(82,h*.2):language==='Spanish'?Math.min(48,h*.12):Math.min(62,h*.15),top=roofH+20,base=h-16,shopH=Math.min(124,h*.39),signY=base-shopH-42,shopY=signY+44;
  const accent=kind==='pharmacy'?'#557e65':kind==='karaoke'?'#66547c':kind==='market'?'#698d7c':t.accent;
  let art=`<ellipse cx="${w/2}" cy="${h-9}" rx="${w/2-6}" ry="8" fill="#354d38" opacity=".13"/>`;
  art+=box(14,top,w-28,base-top,wood?'#a59072':t.wall,t.trim,2);
  // Cornices and rooflines are shared shapes, varied by region and building type.
  if(modern){art+=box(8,top-15,w-16,17,t.roof,t.trim,2)+box(w*.7,top-29,w*.18,14,t.wall,t.trim,1);}
  else if(language==='Japanese'){
    art+=`<path d="M5 ${top-3}Q${w*.12} ${top-9} 25 20H${w-25}Q${w*.88} ${top-9} ${w-5} ${top-3}Z" fill="${t.roof}" stroke="${t.trim}" stroke-width="3"/>`;
    for(let x=30;x<w-20;x+=24)art+=line(x,23,x-9,top-5,'#92998b',2);
  }else if(language==='French'){
    art+=`<path d="M9 ${top-4}L32 17H${w-32}L${w-9} ${top-4}Z" fill="${t.roof}" stroke="${t.trim}" stroke-width="3"/>`;
    for(let x=w*.27;x<w*.8;x+=w*.23)art+=box(x-12,top-33,24,24,t.wall,t.trim,2)+pane(x-7,top-28,14,16,0);
  }else{
    art+=`<path d="M6 ${top-3}L${w*.5} 12L${w-6} ${top-3}Z" fill="${t.roof}" stroke="${t.trim}" stroke-width="3"/>`;
    if(language==='Spanish')for(let y=top-14;y>25;y-=10)art+=line(w*.25,y,w*.75,y,'#cf9172',2);
  }
  art+=box(10,top-2,w-20,8,t.wall,t.trim,1);
  const upperH=signY-top-9,cols=kind==='shopping-mall'?6:Math.max(2,Math.floor(w/105));
  for(let row=0;row<rows;row++){
    const cellH=upperH/rows,wy=top+9+row*cellH,wh=Math.max(15,cellH-22),ww=(w-60)/cols*.67;
    art+=line(16,wy+wh+9,w-16,wy+wh+9,t.trim,1);
    for(let col=0;col<cols;col++){
      const wx=30+col*(w-60)/cols+((w-60)/cols-ww)/2;
      art+=pane(wx,wy,ww,wh)+line(wx+ww/2,wy,wx+ww/2,wy+wh,t.trim)+line(wx,wy+wh*.45,wx+ww,wy+wh*.45,'#d9e5d9',2);
      if(language==='Spanish'||language==='French'){
        art+=line(wx-5,wy+wh-1,wx+ww+5,wy+wh-1,'#51574c',3)+line(wx-5,wy+wh+9,wx+ww+5,wy+wh+9,'#51574c',3);
        for(let n=0;n<5;n++)art+=line(wx-3+n*(ww+6)/4,wy+wh,wx-3+n*(ww+6)/4,wy+wh+9,'#51574c',1.5);
      }
      if(language==='German'&&kind!=='shopping-mall')art+=box(wx-9,wy,7,wh,'#7d9178',t.trim,0)+box(wx+ww+2,wy,7,wh,'#7d9178',t.trim,0);
    }
  }
  if(language==='German'&&['bookstore','cafe'].includes(kind)){
    art+=line(20,top+8,20,signY-6,t.trim,7)+line(w-20,top+8,w-20,signY-6,t.trim,7)+line(w/2,top+8,w/2,signY-6,t.trim,6);
    for(let row=0;row<rows;row++){const y=top+9+row*upperH/rows;art+=line(23,y,42,y+upperH/rows-22,t.trim,4)+line(w-23,y,w-42,y+upperH/rows-22,t.trim,4);}
  }
  if((language==='Japanese'||language==='Chinese')&&!wood&&rows)art+=box(w-65,top+13,40,24,'#c5c8ba',t.trim,2)+[0,1,2].map(n=>line(w-59,top+19+n*5,w-31,top+19+n*5,t.trim,1)).join('');
  // Local-language sign, glass display and a clearly readable entrance.
  art+=box(16,signY,w-32,39,wood?'#eee3c4':accent,t.trim,2);
  const weight=[...label].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.62),0),font=Math.min(25,(w-58)/weight);
  art+=text(label,w/2,signY+20,font,wood?t.trim:'#fff6df');
  const doorW=Math.min(64,w*.2),doorX=w*(['hotel','station','shopping-mall'].includes(kind)?.5:.62)-doorW/2,glassY=shopY+8,glassH=base-glassY-7;
  art+=pane(25,glassY,doorX-37,glassH)+box(doorX,shopY+5,doorW,base-shopY-5,'#58756c',t.trim,1)+pane(doorX+7,shopY+13,doorW-14,base-shopY-26,0)+line(doorX+doorW-12,base-43,doorX+doorW-12,base-28,'#f2dbaa',3);
  art+=pane(doorX+doorW+12,glassY,w-doorX-doorW-37,glassH)+line(27,glassY+glassH*.45,doorX-15,glassY+glassH*.45,t.trim,3);
  if(language==='Spanish')art+=`<path d="M${doorX+7} ${shopY+37}Q${doorX+doorW/2} ${shopY+4} ${doorX+doorW-7} ${shopY+37}" fill="none" stroke="${t.trim}" stroke-width="3"/>`;
  if(wood)for(let x=27;x<doorX-14;x+=13)art+=line(x,base-27,x,base-6,'#71614b',5);
  if(kind==='bookstore'||kind==='market'){
    const colors=['#b67d63','#d8bd7b','#75958b','#a0a474'];
    for(let row=0;row<2;row++)for(let col=0;col<Math.floor((doorX-52)/17);col++)art+=box(34+col*17,glassY+23+row*31,11,21,colors[(row+col)%4],t.trim,0);
  }
  if(kind==='restaurant'||kind==='cafe'){
    const awnY=shopY-2;art+=`<path d="M20 ${awnY}H${w-20}L${w-13} ${awnY+20}H13Z" fill="${accent}" stroke="${t.trim}" stroke-width="2"/>`;
    if(language!=='Japanese')for(let x=26;x<w-25;x+=30)art+=box(x,awnY+1,13,17,'#e9dfc2','none',0);
    if(wood&&kind==='restaurant')for(let n=0;n<3;n++)art+=box(doorX-3+n*(doorW+6)/3,shopY+6,(doorW+6)/3-2,31,'#a55f4d',t.trim,0);
    if(kind==='cafe')art+=box(45,base-43,25,20,'#eee3c9',t.trim,3)+`<path d="M70 ${base-40}q15 0 0 14" fill="none" stroke="${t.trim}" stroke-width="3"/>`;
    else art+=`<path d="M41 ${base-40}h44q-4 20-22 20T41 ${base-40}" fill="#e9d9b3" stroke="${t.trim}" stroke-width="2"/>`;
  }
  if(kind==='market')art+=box(16,top+11,w-32,9,accent,'none',0)+box(16,top+24,w-32,5,language==='Japanese'?'#be8b66':'#dbbf7b','none',0);
  if(kind==='pharmacy'){
    if(language==='German')art+=box(28,glassY+14,44,46,'#a35343',t.trim,2)+text('A',50,glassY+38,31,'#fff5d9');
    else art+=box(44,glassY+15,13,39,'#507e62','none',1)+box(31,glassY+28,39,13,'#507e62','none',1);
  }
  if(kind==='karaoke'){
    art+=box(21,top+12,7,signY-top-22,'#c3a5c4','none',3)+box(w-28,top+12,7,signY-top-22,'#d6b877','none',3);
    art+=circle(w/2,top+upperH*.5,24,'#72658b',t.trim)+text('♪',w/2,top+upperH*.5,32,'#f2d58b');
  }
  if(kind==='shopping-mall')for(let col=0;col<4;col++)art+=pane(w/2-70+col*36,shopY+9,31,base-shopY-14,0);
  if(kind==='hotel')art+=box(20,shopY-3,w-40,14,accent,t.trim,1)+[.22,.78].map(n=>box(w*n-4,base-52,8,45,t.trim,t.trim,0)).join('');
  if(kind==='station'){
    const clockY=(top+signY)/2;
    art+=circle(w/2,clockY,Math.min(21,(signY-top)/2-3),'#f3ebd5',t.trim)+line(w/2,clockY,w/2,clockY-13,t.trim,3)+line(w/2,clockY,w/2+10,clockY+5,t.trim,3);
    art+=box(30,shopY+2,w-60,12,t.roof,t.trim,1)+box(43,base-51,55,36,'#e2e5d8',t.trim,5)+box(49,base-45,43,14,t.glass,t.trim,1)+circle(54,base-11,4,t.trim)+circle(87,base-11,4,t.trim);
  }
  art+=box(9,base,w-18,7,'#b9b6a4',t.trim,1);
  return {label,locale:t.locale,enter:t.enter,svg:`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${art}</svg>`};
}
export function initializeBuildingFacades(app){
  let previous='';
  function render(){const language=app.dataset.learningLanguage||'Japanese';if(language===previous)return;previous=language;
    for(const button of app.querySelectorAll('.map-building')){const art=buildingFacade(button.dataset.encounter,language);button.classList.add('geometry-building');button.innerHTML=art.svg;button.lang=art.locale;button.setAttribute('aria-label',`${art.enter}: ${art.label}`);button.dataset.facadeLanguage=language;}
  }
  render();new MutationObserver(render).observe(app,{attributes:true,attributeFilter:['data-learning-language']});
}
