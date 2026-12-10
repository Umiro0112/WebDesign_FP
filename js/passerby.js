import { playerState } from './player-state.js?v=comfort-76';
import { savePhrase,readSavedPhrases } from './lesson.js?v=collection-52';
import { passerbyCopy,passerbyProfile,normalizePasserby,acceptsThanks } from './passerby-data.js?v=neighbors-21';
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function initializePasserby(app,{close,onSaved}){
  const panel=app.querySelector('[data-panel="dialogue"]'),primary=panel.querySelector('[data-dialogue-primary]');
  const content=document.createElement('div');content.className='passerby-conversation';panel.querySelector('.dialogue-copy').append(content);
  let language='Japanese',words=passerbyCopy.Japanese,topic=null,stage='topics',phrase='',reply='',solved=false,built=[],order=[],error=false,attempts=0,hint=false,choices=false,completed=false;
  let profile=passerbyProfile('guide'),profileId='guide';
  const button=(label,action,value='',className='secondary-button')=>`<button type="button" class="${className}" data-street="${action}" data-value="${value}">${esc(label)}</button>`;
  const saved=()=>readSavedPhrases().some(p=>p.language===language&&p.phrase===phrase);
  function shuffle(){order=words.chunks[topic].map((_,i)=>i);for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}if(order.every((n,i)=>n===i))order.reverse();}
  function reset(){topic=null;stage='topics';phrase='';reply='';solved=false;built=[];error=false;attempts=0;hint=false;choices=false;completed=false;render();}
  function render(){
    let body='';
    if(stage==='topics'){primary.textContent=words.greeting;body=words.topics.map((line,i)=>button(line,'topic',i)).join('');}
    else if(stage==='branch'){primary.textContent=solved?reply:words.prompts[topic];if(!solved)body=words.options[topic].map((line,i)=>button(line,'branch',i)).join('');}
    else if(stage==='build'){
      primary.textContent=solved?reply:words.follow;
      if(!solved)body=`<div class="street-built">${built.map(i=>button(words.chunks[topic][i],'remove',i)).join('')||'…'}</div><div class="street-tokens">${order.filter(i=>!built.includes(i)).map(i=>button(words.chunks[topic][i],'token',i)).join('')}</div><div class="street-actions">${button('↺','reset')}${button('→','check','','primary-button')}${button(words.help,'hint')}</div>${hint?`<p class="street-hint">${esc(words.answers[topic])}</p>`:''}`;
    }else if(stage==='thanks'){
      primary.textContent=solved?words.bye:words.farewell;
      if(!solved)body=`${choices?button(words.thanks,'thanks','','primary-button'):`<form data-street-form><input name="answer" aria-label="${esc(words.send)}" autocomplete="off" lang="${words.locale}" required placeholder="…" ${error?'aria-invalid="true"':''}><button class="primary-button" type="submit" aria-label="${esc(words.send)}">→</button></form>`}<div class="street-actions">${button(words.help,'hint')}${button(words.choices,'choices')}</div>${hint?`<p class="street-hint">${esc(words.thanks)}</p>`:''}`;
    }
    if(error)body+=`<p class="street-retry" role="status">${esc(words.retry)}</p>`;
    if(solved)body=`<p class="street-player-line">${esc(phrase)}</p>${body}<div class="street-actions">${button(saved()?words.saved:words.keep,'save')}${button(stage==='thanks'?words.finish:words.next,stage==='thanks'?'finish':'next','','primary-button')}</div>`;
    content.innerHTML=body;content.lang=words.locale;primary.lang=words.locale;panel.querySelector('[data-dialogue-translation]').textContent='';
    if(stage==='thanks'&&!solved)content.querySelector('input')?.focus();
  }
  function answerThanks(value){if(solved||stage!=='thanks')return;if(acceptsThanks(value,words)){solved=true;phrase=words.thanks;error=false;}else{error=true;attempts++;hint=attempts>=2;}render();}
  content.addEventListener('submit',event=>{if(!event.target.matches('[data-street-form]'))return;event.preventDefault();event.stopPropagation();answerThanks(new FormData(event.target).get('answer'));});
  content.addEventListener('click',event=>{
    const target=event.target.closest('[data-street]');if(!target)return;event.stopPropagation();const action=target.dataset.street,value=Number(target.dataset.value);
    if(action==='topic'&&stage==='topics'&&profile.topics[value]){topic=value;stage='branch';}
    else if(action==='branch'&&stage==='branch'&&!solved&&words.options[topic][value]){solved=true;phrase=words.options[topic][value];reply=words.replies[topic][value];}
    else if(action==='token'&&stage==='build'&&!solved&&!built.includes(value)&&order.includes(value)){built.push(value);error=false;}
    else if(action==='remove'&&stage==='build'&&!solved)built=built.filter(i=>i!==value);
    else if(action==='reset'&&stage==='build'&&!solved){built=[];error=false;}
    else if(action==='check'&&stage==='build'&&!solved){if(built.length===words.chunks[topic].length&&normalizePasserby(built.map(i=>words.chunks[topic][i]).join(' '))===normalizePasserby(words.answers[topic])){solved=true;phrase=words.answers[topic];reply=words.followReplies[topic];error=false;}else{error=true;attempts++;hint=attempts>=2;}}
    else if(action==='next'&&solved){stage=stage==='branch'?'build':'thanks';solved=false;phrase='';reply='';error=false;attempts=0;hint=false;choices=false;built=[];if(stage==='build')shuffle();}
    else if(action==='hint')hint=true;
    else if(action==='choices'&&stage==='thanks')choices=true;
    else if(action==='thanks'){answerThanks(words.thanks);return;}
    else if(action==='save'&&solved){onSaved?.(savePhrase({id:`street:${language}:${phrase}`,language,locale:words.locale,phrase,meaning:'',guide:words.guide}));}
    else if(action==='finish'&&stage==='thanks'&&solved&&!completed){completed=true;playerState.reward(`passerby:${language}:${profileId==='guide'?'':profileId+':'}${profile.topics[topic]}`,40);close();return;}
    render();
  });
  return{open(nextLanguage,npcId='guide'){profileId=npcId==='resident'?'resident':'guide';profile=passerbyProfile(profileId);language=profile.copy[nextLanguage]?nextLanguage:'Japanese';words=profile.copy[language];panel.dataset.speakerId=profileId;panel.classList.add('street-dialogue');reset();}};
}
