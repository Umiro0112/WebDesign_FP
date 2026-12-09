import { setScenePaused } from "./scene-time.js?v=pause-18";
import { taskReminders } from "./task-reminders.js?v=tasks-19";
import { playerState, journeyClock } from "./player-state.js?v=pause-18";
const copy = {
  Japanese: { day:"日目", endless:"自由探索", morning:"朝", dayTime:"昼", dusk:"夕暮れ", night:"夜", low:"そろそろ食事や気分転換はいかがですか？", failedFood:"おなかが先に閉店しました。", failedMood:"気分の電池が切れました。", failed:"ことばの才能は無事です！次の旅では、ごはんと休憩も予定に入れてあげましょう。", won:"21日間、よく旅しました！", wonBody:"たくさん話して、歩いて、自分のペースを見つけましたね。このまま自由探索もできます。自由探索では失敗判定はありません。", restart:"最初から", exit:"主画面へ退出", continue:"探索を続ける", close:"戻る", },
  Chinese: { day:"天", endless:"自由探索", morning:"早晨", dayTime:"白天", dusk:"黄昏", night:"夜晚", low:"小提醒：该给肚子或心情充个电啦。", failedFood:"肚子先打烊，冒险家暂停营业。", failedMood:"心情电量不足，冒险家申请充电。", failed:"这不是语言天赋掉线，只是饭和休息没跟上。带上这次学会的表达，我们再来一趟？", won:"21天，通关啦！", wonBody:"你已经在这里认真生活、开口交流了21天。恭喜！想多逛一会儿，可以进入没有失败判定的无限探索。", restart:"重新开始", exit:"退出到主界面", continue:"继续探索", close:"返回游戏", },
  Spanish: { day:"Día", endless:"Exploración libre", morning:"Mañana", dayTime:"Día", dusk:"Atardecer", night:"Noche", low:"¡Tu estómago o tu ánimo necesitan una recarga!", failedFood:"Tu estómago ha cerrado antes que las tiendas.", failedMood:"Tu ánimo pide una pausa para recargarse.", failed:"Tu talento para los idiomas sigue intacto. La próxima vez, añade comida y descansos al itinerario. ¿Otra aventura?", won:"¡21 días completados!", wonBody:"¡Enhorabuena por explorar y conversar! Puedes seguir sin límite y sin perder la partida, o volver al inicio.", restart:"Empezar de nuevo", exit:"Salir al inicio", continue:"Seguir explorando", close:"Volver", },
  French: { day:"Jour", endless:"Exploration libre", morning:"Matin", dayTime:"Jour", dusk:"Crépuscule", night:"Nuit", low:"Votre estomac ou votre humeur a besoin d’une recharge !", failedFood:"Votre estomac a fermé boutique un peu tôt.", failedMood:"Votre humeur demande une pause recharge.", failed:"Votre talent pour les langues va très bien ! Ajoutez juste des repas et des pauses au prochain programme.", won:"21 jours accomplis !", wonBody:"Bravo pour toutes ces découvertes et conversations ! Continuez sans limite et sans échec, ou retournez à l’accueil.", restart:"Recommencer", exit:"Quitter vers l’accueil", continue:"Continuer à explorer", close:"Retour", },
  German: { day:"Tag", endless:"Freies Erkunden", morning:"Morgen", dayTime:"Tag", dusk:"Abend", night:"Nacht", low:"Bauch oder Stimmung brauchen eine kleine Aufladung!", failedFood:"Dein Magen hat schon Feierabend gemacht.", failedMood:"Deine Stimmung braucht eine Ladepause.", failed:"Dein Sprachtalent ist noch da! Plane beim nächsten Ausflug auch Essen und Pausen ein.", won:"21 Tage geschafft!", wonBody:"Glückwunsch zu deinen Entdeckungen und Gesprächen! Erkunde unbegrenzt ohne Niederlage weiter oder kehre zum Start zurück.", restart:"Neu anfangen", exit:"Zur Startseite", continue:"Weiter erkunden", close:"Zurück", },
};

const pauseCopy={Japanese:['一時停止','再開する','一時停止中'],Chinese:['暂停','继续游戏','已暂停'],Spanish:['Pausar','Reanudar','En pausa'],French:['Pause','Reprendre','En pause'],German:['Pausieren','Fortsetzen','Pausiert']};
export function initializeExpeditionUI(app,{onExit,onRestart,onContinue}) {
  const tasksEl=document.createElement('aside');tasksEl.className='journey-tasks';tasksEl.setAttribute('aria-live','polite');tasksEl.setAttribute('aria-atomic','true');tasksEl.innerHTML='<strong data-task-title></strong><ul></ul>';
  app.querySelector('.game-header-actions').before(tasksEl);
  let lastTasks='';
  const group=document.createElement('div');group.className='journey-controls';
  group.innerHTML='<div class="expedition-clock" role="img"><span class="clock-dial" aria-hidden="true"><i></i><b>☀</b></span><span class="clock-copy"><strong data-journey-day></strong><span data-journey-phase></span></span></div><button type="button" class="journey-pause-button" data-journey-pause><span aria-hidden="true">Ⅱ</span></button>';
  app.querySelector('.game-header-actions').prepend(group);
  const clockEl=group.querySelector('.expedition-clock'),pauseButton=group.querySelector('[data-journey-pause]');
  const dialog=document.createElement('dialog');dialog.className='expedition-dialog';dialog.dataset.journeyDialog='';app.append(dialog);
  const cover=document.createElement('section');cover.className='expedition-pause-cover';cover.hidden=true;cover.dataset.pauseCover='';
  app.querySelector('[data-screen="game"]').append(cover);
  let panel=null,panelLanguage=null,wasPaused=false;
  const words=()=>copy[app.dataset.learningLanguage]||copy.Japanese;
  const pausedWords=()=>pauseCopy[app.dataset.learningLanguage]||pauseCopy.Japanese;
  const dayText=(day)=>app.dataset.learningLanguage==='Japanese'?`${day}日目`:app.dataset.learningLanguage==='Chinese'?`第${day}天`:`${words().day} ${day}`;
  const btn=(action,label,primary=false)=>`<button type="button" class="${primary?'primary-button':'secondary-button'}" data-journey-action="${action}">${label}</button>`;
  function close(){dialog.close();panel=null;}
  function open(kind){
    if(panel===kind&&dialog.open&&panelLanguage===app.dataset.learningLanguage)return;
    panel=kind;panelLanguage=app.dataset.learningLanguage;
    const text=words(),state=playerState.snapshot(),clock=journeyClock(state.journey);
    const failure=state.fullness<=.0001?text.failedFood:text.failedMood;
    dialog.innerHTML=`<span class="journey-result-icon" aria-hidden="true">${kind==='won'?'✦':'☕'}</span><h2>${kind==='won'?text.won:failure}</h2><p>${kind==='won'?text.wonBody:text.failed}</p><p>${dayText(Math.min(21,clock.day))} / 21</p><div class="journey-actions">${kind==='won'?btn('continue',text.continue,true):btn('restart',text.restart,true)}${btn('exit',text.exit)}</div>`;
    window.dispatchEvent(new Event('blur'));if(!dialog.open)dialog.showModal();
  }
  dialog.addEventListener('cancel',event=>event.preventDefault());
  function action(event){
    const value=event.target.closest('[data-journey-action]')?.dataset.journeyAction;
    if(!value)return;
    event.stopPropagation();
    if(value==='resume')playerState.setPaused(false);
    else if(value==='continue'){close();playerState.continueJourney();onContinue?.();}
    else if(value==='restart'){close();onRestart();}
    else if(value==='exit'){close();onExit();}
  }
  dialog.addEventListener('click',action);cover.addEventListener('click',action);
  pauseButton.addEventListener('click',()=>playerState.setPaused(!playerState.snapshot().journey.paused));
  for(const type of ['keydown','keyup'])document.addEventListener(type,event=>{
    if(dialog.open){event.stopImmediatePropagation();return;}
    if(!playerState.snapshot().journey.paused)return;
    event.stopImmediatePropagation();
    if(type==='keydown'&&event.key==='Escape'){event.preventDefault();playerState.setPaused(false);}
    else if(!event.target.closest('[data-journey-pause],[data-journey-action]')&&event.key!=='Tab')event.preventDefault();
  },true);
  app.addEventListener('click',event=>{
    if(playerState.snapshot().journey.paused&&!event.target.closest('[data-journey-pause],[data-journey-action],[data-action="go-home"]')){event.preventDefault();event.stopImmediatePropagation();}
  },true);
  function render(state){
    const text=words(),pauseText=pausedWords(),clock=journeyClock(state.journey),{phase,hour,sunrise,sunset}=clock;
    const label=phase==='day'?text.dayTime:text[phase];
    const reminders=taskReminders(state,phase,app.dataset.learningLanguage),taskKey=JSON.stringify(reminders);
    if(taskKey!==lastTasks){
      lastTasks=taskKey;tasksEl.hidden=!reminders.tasks.length;tasksEl.querySelector('[data-task-title]').textContent=reminders.title;
      tasksEl.querySelector('ul').replaceChildren(...reminders.tasks.map(task=>{const li=document.createElement('li');li.dataset.taskKind=task.kind;li.textContent=task.text;return li;}));
    }
    clockEl.setAttribute('aria-label',`${dayText(clock.day)} · ${label}`);
    clockEl.querySelector('[data-journey-day]').textContent=state.journey.status==='endless'?`${dayText(clock.day)} · ∞`:`${dayText(Math.min(21,clock.day))} / 21`;
    clockEl.querySelector('[data-journey-phase]').textContent=label;
    clockEl.querySelector('.clock-dial').style.background=`conic-gradient(#414c70 0deg ${sunrise*15}deg,#edcf78 ${sunrise*15}deg ${(sunset-.75)*15}deg,#d69364 ${(sunset-.75)*15}deg ${(sunset+.75)*15}deg,#414c70 ${(sunset+.75)*15}deg 360deg)`;
    clockEl.querySelector('.clock-dial i').style.transform=`rotate(${hour*15}deg)`;
    clockEl.querySelector('.clock-dial b').textContent=phase==='night'?'☾':phase==='dusk'?'◒':'☀';
    app.dataset.dayPhase=phase;app.style.setProperty('--night-shade',phase==='night'?'.16':phase==='dusk'?'.08':'0');
    const paused=Boolean(state.journey.active&&state.journey.paused);
    setScenePaused(paused);app.dataset.gamePaused=String(paused);cover.hidden=!paused;
    pauseButton.setAttribute('aria-label',paused?pauseText[1]:pauseText[0]);pauseButton.title=paused?pauseText[1]:pauseText[0];pauseButton.setAttribute('aria-pressed',String(paused));pauseButton.firstElementChild.textContent=paused?'▶':'Ⅱ';
    pauseButton.disabled=!state.journey.active||!['running','endless'].includes(state.journey.status);
    if(paused){
      if(!wasPaused||cover.dataset.pauseLanguage!==app.dataset.learningLanguage){cover.dataset.pauseLanguage=app.dataset.learningLanguage;cover.innerHTML=`<div class="pause-card"><h2>${pauseText[2]}</h2><div class="journey-actions">${btn('resume',pauseText[1],true)}${btn('restart',text.restart)}${btn('exit',text.exit)}</div></div>`;}
      if(!wasPaused)window.dispatchEvent(new Event('blur'));
    }
    wasPaused=paused;
    const ended=['failed','won'].includes(state.journey.status)&&!state.journey.acknowledged;
    if(ended)open(state.journey.status);else if(state.journey.acknowledged&&['failed','won'].includes(panel))close();
    const low=state.fullness<20||state.mood<20;clockEl.classList.toggle('needs-care',low);clockEl.title=low?text.low:'';
  }
  playerState.subscribe(render);
  new MutationObserver(()=>render(playerState.snapshot())).observe(app,{attributes:true,attributeFilter:['data-learning-language']});
  return{close};
}
