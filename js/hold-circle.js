export const holdWords={Japanese:'長押し',Spanish:'Mantén pulsado',French:'Maintenir',German:'Gedrückt halten',Chinese:'长按'};
export function setHoldIcon(target,icon){let symbol=target.querySelector(':scope > .hold-symbol');if(!symbol){symbol=document.createElement('span');symbol.className='hold-symbol';symbol.setAttribute('aria-hidden','true');target.append(symbol);}symbol.textContent=icon;}
export function bindHoldCircle(app,target,{canStart,start,stop,icon}){
 target.dataset.holdControl='';target.style.touchAction='none';if(target.tagName!=='BUTTON'){target.setAttribute('role','button');target.tabIndex=0;}
 if(icon)setHoldIcon(target,icon);
 const caption=document.createElement('span');caption.className='hold-caption';caption.dataset.localeIgnore='';target.append(caption);
 const sync=()=>{const text=holdWords[app.dataset.learningLanguage]||holdWords.Japanese;caption.textContent=text;target.setAttribute('aria-label',text);};sync();new MutationObserver(sync).observe(app,{attributes:true,attributeFilter:['data-learning-language']});
 let active=false;
 const end=()=>{if(!active)return;active=false;stop();};
 target.addEventListener('pointerdown',event=>{if(active||event.button!==0||document.hidden||app.dataset.gamePaused==='true'||!canStart())return;event.preventDefault();event.stopPropagation();active=true;target.setPointerCapture?.(event.pointerId);start();});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(event,end);
 target.addEventListener('pointermove',event=>{if(!active)return;const r=target.getBoundingClientRect();if(event.clientX<r.left-8||event.clientX>r.right+8||event.clientY<r.top-8||event.clientY>r.bottom+8)end();});
 target.addEventListener('contextmenu',event=>event.preventDefault());window.addEventListener('blur',end);document.addEventListener('visibilitychange',()=>{if(document.hidden)end();});return end;
}
