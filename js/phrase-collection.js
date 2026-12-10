import {readSavedPhrases,savePhrase} from './lesson.js?v=neighbors-88';
import {localeCodes,L} from './locale-core.js?v=neighbors-88';
import {pronunciation} from './pronunciation.js?v=collection-57';
import {englishGloss} from './hover-translate.js?v=neighbors-88';
import {addPhrases} from './hover-glossary.js?v=neighbors-88';
import {buildingFacade} from './building-facades.js?v=neighbors-88';
const words={Japanese:['收藏本句','保存済み','保存する文を選ぶ','読みに変換中…','読みを再試行'],Spanish:['Guardar frase','Guardada','Elegir una frase','Cargando pronunciación…','Reintentar pronunciación'],French:['Garder cette phrase','Enregistrée','Choisir une phrase','Chargement de la prononciation…','Réessayer la prononciation'],German:['Satz merken','Gespeichert','Satz auswählen','Aussprache wird geladen…','Aussprache erneut laden'],Chinese:['收藏本句','已收藏','选择要收藏的句子','正在生成读音…','重新加载读音']};
words.Japanese[0]='この文を保存';
export const collectionWords=language=>words[language]||words.Japanese;
const excluded='[data-sentence-dock],.close-button,.dialogue-translation,.practice-header,.practice-token-bank,.street-tokens,.street-built,.practice-built-line,.karaoke-sentence,[data-practice-save],[data-street="save"],.pharmacy-shelf-view,.bookstore-shelf-view,.karaoke-catalog';
export function splitSentences(text,language){return [...new Intl.Segmenter(localeCodes[language],{granularity:'sentence'}).segment(text)].map(x=>x.segment.trim()).filter(x=>/\p{L}/u.test(x));}
export function dialogueSentences(root,language){
  const result=new Set();
  const ownText=[...(root.childNodes||[])].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim();
  if(ownText)for(const sentence of splitSentences(ownText,language))result.add(sentence);
  const primary=[...root.querySelectorAll('.dialogue-primary,[data-dialogue-primary],.practice-line h2,.staff-line h2')];
  for(const element of [...new Set([...primary,...root.querySelectorAll('h2,h3,p,button,label,.street-player-line')])]){
    if(element.closest(excluded)||element.closest('[lang]')?.getAttribute('lang')==='en'||!element.getClientRects().length||getComputedStyle(element).visibility==='hidden'||element.closest('[hidden]'))continue;
    const text=element.innerText.replace(/\s+/g,' ').trim();if(text==='×'||text==='…'||text.length>700)continue;
    for(const sentence of splitSentences(text,language))result.add(sentence);
  }
  return [...result];
}
export function decorateSavedCard(card,item){
  const reading=card.querySelector('.phrase-reading'),meaning=card.querySelector('.phrase-meaning');
  reading.textContent=collectionWords(item.language)[3];reading.lang='und';reading.dataset.localeIgnore='';
  const load=()=>pronunciation(item.phrase,item.language).then(value=>{if(reading.isConnected)reading.textContent=value;}).catch(error=>{card.dataset.readingError=String(error.message);if(!reading.isConnected)return;reading.replaceChildren();const retry=document.createElement('button');retry.type='button';retry.textContent=collectionWords(item.language)[4];retry.onclick=load;reading.append(retry);});
  load();
  meaning.lang='en';meaning.dataset.localeIgnore='';
  if(!item.meaning)englishGloss(item.phrase,item.language,item.phrase).then(value=>{if(value&&meaning.isConnected)meaning.textContent=value;});
}
export function initializePhraseCollection(app){
  fetch(new URL('./hover-phrases.json',import.meta.url)).then(r=>r.json()).then(addPhrases).catch(()=>{});
  const histories=new WeakMap();let queued=false;
  const streetSource=()=>({Japanese:'街での会話',Spanish:'Conversación en la calle',French:'Conversation dans la rue',German:'Gespräch auf der Straße',Chinese:'街头对话'}[app.dataset.learningLanguage]);
  function source(){const scene=app.querySelector('[data-scene]:not([hidden])');let kind=scene?.dataset.scene;if(kind==='venue'){const room=scene.querySelector('.venue-room');kind=room?.classList.contains('venue-pharmacy')?'pharmacy':room?.classList.contains('venue-cafe')?'cafe':'bookstore';}if(kind==='mall')kind='shopping-mall';return kind&&kind!=='map'?buildingFacade(kind,app.dataset.learningLanguage).label:streetSource();}
  function update(){
    queued=false;const language=app.dataset.learningLanguage;if(!words[language])return;
    const saved=readSavedPhrases();
    for(const root of app.querySelectorAll('[role="dialog"],[data-panel="dialogue"],[data-staff-bubble],.pharmacy-exit-bubble')){
      if(root.matches('.inventory-modal,.expedition-dialog'))continue;
      const old=root.querySelector(':scope > [data-sentence-dock]');
      const active=app.querySelector('[data-screen="game"].is-active')&&!root.closest('[hidden],[aria-hidden="true"]')&&root.getClientRects().length;
      if(!active){if(old&&!old.hidden)old.hidden=true;continue;}
      const lines=dialogueSentences(root,language);if(!lines.length){if(old&&!old.hidden)old.hidden=true;continue;}
      const place=root.matches('[data-panel="dialogue"]')?streetSource():source();
      let history=histories.get(root);if(!history||history.language!==language||history.place!==place){history={language,place,lines:new Set()};histories.set(root,history);}
      lines.forEach(x=>history.lines.add(x));
      const list=[...new Set([...lines,...history.lines])];const key=JSON.stringify([language,list,saved.filter(x=>x.language===language).map(x=>x.phrase)]);
      if(old&&old.dataset.key===key){if(old.hidden)old.hidden=false;continue;}
      const selected=old?.dataset.lines===JSON.stringify(lines)?old?.querySelector('select')?.value:null;old?.remove();
      const dock=document.createElement('div');dock.dataset.sentenceDock='';dock.dataset.localeIgnore='';dock.dataset.key=key;dock.dataset.lines=JSON.stringify(lines);dock.className='sentence-save-dock';
      const select=document.createElement('select');select.setAttribute('aria-label',words[language][2]);select.lang=localeCodes[language];
      for(const sentence of list){const option=document.createElement('option');option.value=sentence;option.textContent=sentence;select.append(option);}if(list.includes(selected))select.value=selected;
      const button=document.createElement('button');button.type='button';button.className='sentence-save-button';
      const refresh=()=>{const exists=readSavedPhrases().some(x=>x.language===language&&x.phrase===select.value);button.textContent=(exists?'✓ ':'＋ ')+words[language][exists?1:0];button.disabled=exists;};
      select.onchange=refresh;button.onclick=event=>{event.stopPropagation();const phrase=select.value;savePhrase({id:language+':'+phrase,language,locale:localeCodes[language],phrase,source:place,meaning:''});refresh();};
      dock.addEventListener('keydown',event=>event.stopPropagation());dock.addEventListener('click',event=>event.stopPropagation());dock.append(select,button);root.append(dock);refresh();
    }
  }
  const schedule=()=>{if(!queued){queued=true;queueMicrotask(update);}};
  app.addEventListener('click',event=>{if(!event.target.closest('[data-karaoke-check],[data-hotel-check-quiz],[data-practice-check],[data-street="check"]'))return;const root=event.target.closest('[role="dialog"],[data-panel="dialogue"]');if(!root)return;const built=root.querySelector('.karaoke-sentence,.practice-built-line,.street-built');if(!built)return;const language=app.dataset.learningLanguage,place=root.matches('[data-panel="dialogue"]')?streetSource():source();let history=histories.get(root);if(!history||history.language!==language||history.place!==place){history={language,place,lines:new Set()};histories.set(root,history);}const tokens=[...built.querySelectorAll('button')];const text=tokens.length?tokens.map(x=>x.innerText.trim()).join(['Japanese','Chinese'].includes(language)?'':' '):built.innerText;for(const sentence of splitSentences(text,language))history.lines.add(sentence);schedule();},true);
  app.addEventListener('submit',event=>{const root=event.target.closest('[role="dialog"],[data-panel="dialogue"]');if(!root)return;const language=app.dataset.learningLanguage,place=root.matches('[data-panel="dialogue"]')?streetSource():source();let history=histories.get(root);if(!history||history.language!==language||history.place!==place){history={language,place,lines:new Set()};histories.set(root,history);}for(const input of event.target.querySelectorAll('input:not([type="hidden"]),textarea'))for(const sentence of splitSentences(input.value,language))history.lines.add(sentence);schedule();},true);
  new MutationObserver(schedule).observe(app,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-hidden','class','data-learning-language']});
  window.addEventListener('phrases-changed',schedule);schedule();
}
