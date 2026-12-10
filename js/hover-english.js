import {wordAt,addPhrases,localGloss,isEnglish} from './hover-glossary.js?v=neighbors-88';
import {englishGloss} from './hover-translate.js?v=neighbors-88';
export function initializeHoverEnglish(app){
  const layer=document.createElement('div');layer.className='english-hover-layer';layer.setAttribute('popover','manual');layer.setAttribute('aria-hidden','true');
  const tooltip=document.createElement('div');tooltip.className='english-hover-tooltip';tooltip.lang='en';layer.append(tooltip);document.body.append(layer);
  let current=null,timer,request=0,lastPoint=null;
  fetch(new URL('./hover-phrases.json',import.meta.url)).then(r=>r.json()).then(addPhrases).catch(()=>{});
  function hide(){clearTimeout(timer);request++;current=null;lastPoint=null;layer.querySelectorAll('.english-hover-mark').forEach(x=>x.remove());if(layer.matches(':popover-open'))layer.hidePopover();layer.hidden=true;}
  function position(x,y){const width=tooltip.offsetWidth,height=tooltip.offsetHeight;tooltip.style.left=Math.max(8,Math.min(innerWidth-width-8,x+12))+'px';tooltip.style.top=(y+height+24<innerHeight?y+20:Math.max(8,y-height-12))+'px';}
  function show(value){tooltip.textContent=value;layer.hidden=false;if(!layer.matches(':popover-open'))layer.showPopover();position(lastPoint.x,lastPoint.y);}
  function hit(x,y,target){
    let node,offset;
    // SVG storefronts disable pointer events on their art, so browser caret APIs
    // may return an unrelated label. Hit-test their actual glyph ranges first.
    const signs=target.closest('text')?[target.closest('text')]:target.querySelectorAll('svg text');
    for(const sign of signs){const b=sign.getBoundingClientRect();if(x<b.left||x>b.right||y<b.top||y>b.bottom)continue;const walker=document.createTreeWalker(sign,NodeFilter.SHOW_TEXT);let n;while((n=walker.nextNode()))for(let i=0;i<n.length;i++){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+1);if([...r.getClientRects()].some(b=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom))return {node:n,offset:i};}}
    const caret=document.caretPositionFromPoint?.(x,y);if(caret){node=caret.offsetNode;offset=caret.offset;}
    else{const range=document.caretRangeFromPoint?.(x,y);node=range?.startContainer;offset=range?.startOffset;}
    if(node?.nodeType!==Node.TEXT_NODE||!target.contains(node)){
      // SVG signs need explicit text-range hit testing in some browsers.
      if(target.childElementCount>8)return null;
      const walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);let candidate;
      while((candidate=walker.nextNode()))for(let i=0;i<candidate.length;i++){const r=document.createRange();r.setStart(candidate,i);r.setEnd(candidate,i+1);if([...r.getClientRects()].some(b=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom))return {node:candidate,offset:i};}
      return null;
    }
    return {node,offset};
  }
  document.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch')return;
    const target=event.target,language=app.dataset.learningLanguage;
    if(!app.querySelector('[data-screen="game"].is-active')||!app.contains(target)||(target.closest('input,textarea,script,style,kbd,.menu-item-romaji')||target.closest('[lang]')?.getAttribute('lang')==='en')||!language){hide();return;}
    const found=hit(event.clientX,event.clientY,target);if(!found){hide();return;}
    const authored=found.node.parentElement.closest('[data-english-gloss]');
    const text=found.node.data,trimmed=text.trim(),start=text.indexOf(trimmed);
    const word=authored?{text:trimmed,start,end:start+trimmed.length,meaning:authored.dataset.englishGloss}:wordAt(text,found.offset,language);if(!word||!/[\p{L}]/u.test(word.text)||isEnglish(word.text,language)){hide();return;}
    const range=document.createRange();range.setStart(found.node,word.start);range.setEnd(found.node,word.end);
    const rects=[...range.getClientRects()];if(!rects.some(r=>event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom)){hide();return;}
    if(current?.node===found.node&&current.start===word.start&&current.language===language){lastPoint={x:event.clientX,y:event.clientY};position(lastPoint.x,lastPoint.y);return;}
    hide();current={node:found.node,start:word.start,language,text:found.node.data};lastPoint={x:event.clientX,y:event.clientY};
    for(const rect of rects){const mark=document.createElement('i');mark.className='english-hover-mark';Object.assign(mark.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});layer.prepend(mark);}
    const local=word.meaning||localGloss(word.text,language,found.node.data);show(local||'…');
    if(local)return;
    const id=++request;
    timer=setTimeout(async()=>{const meaning=await englishGloss(word.text,language,found.node.data);if(id!==request||!current||current.node.data!==current.text)return;if(meaning)show(meaning);else show('Translation unavailable');},280);
  },{passive:true});
  document.addEventListener('scroll',hide,true);document.addEventListener('keydown',hide,true);document.documentElement.addEventListener('pointerleave',hide);window.addEventListener('blur',hide);window.addEventListener('resize',hide);
  // Discard stale highlights when a conversation, scene or language changes.
  new MutationObserver(()=>{if(current){const range=document.createRange();if(current.node.isConnected)range.selectNodeContents(current.node);if(!current.node.isConnected||!range.getClientRects().length||current.node.data!==current.text||app.dataset.learningLanguage!==current.language)hide();}}).observe(app,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','data-learning-language']});
  hide();
}
