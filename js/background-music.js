const BASE_VOLUME=.35;
export function musicVolume(sleeping,opacity){return BASE_VOLUME*(sleeping?1-Math.max(0,Math.min(1,Number(opacity)||0)):1);}
export function createMusicPauseFader(audio,{getBaseVolume=()=>BASE_VOLUME,initiallyPaused=false,now=()=>performance.now(),requestFrame=callback=>requestAnimationFrame(callback),cancelFrame=id=>cancelAnimationFrame(id),duration=1200}={}){
  let gain=initiallyPaused?0:1,target=gain,frame=null;
  const applyVolume=()=>{audio.volume=getBaseVolume()*gain;};
  function cancel(){if(frame!==null)cancelFrame(frame);frame=null;}
  function setPaused(paused){
    const next=paused?0:1;if(next===target&&(frame!==null||gain===next)){applyVolume();return;}
    cancel();target=next;const from=gain,start=now();
    function step(time){frame=null;const progress=Math.min(1,Math.max(0,(time-start)/duration)),smooth=progress*progress*(3-2*progress);gain=from+(target-from)*smooth;applyVolume();if(progress<1)frame=requestFrame(step);else if(target===0)audio.pause();}
    frame=requestFrame(step);
  }
  applyVolume();return {setPaused,applyVolume,cancel,get gain(){return gain;}};
}

export function initializeBackgroundMusic(app){
  if(app.querySelector('[data-game-bgm]'))return;
  const audio=document.createElement('audio');
  audio.dataset.gameBgm='';audio.src=new URL('../assets/audio/seth-martin-landstrom.mp3',import.meta.url).href;
  audio.loop=true;audio.preload='auto';audio.hidden=true;audio.volume=BASE_VOLUME;app.append(audio);
  const game=app.querySelector('[data-screen="game"]'),sleepVeil=app.querySelector('[data-hotel-sleep]');
  const fader=createMusicPauseFader(audio,{initiallyPaused:app.dataset.gamePaused==='true',getBaseVolume:()=>musicVolume(app.dataset.hotelSleeping==='true',sleepVeil?.style.opacity)});
  let blocked=false,starting=false;
  function sync(){
    if(!game.classList.contains('is-active')){fader.cancel();audio.pause();return;}
    const paused=app.dataset.gamePaused==='true';fader.setPaused(paused);fader.applyVolume();
    if(paused){if(fader.gain===0)audio.pause();return;}
    if(audio.paused&&!blocked&&!starting){
      starting=true;
      audio.play().catch(()=>{blocked=true;}).finally(()=>{starting=false;if(!game.classList.contains('is-active')||(app.dataset.gamePaused==='true'&&fader.gain===0))audio.pause();});
    }
  }
  // Browsers require a user gesture before audible playback; retry on interaction.
  const unlock=()=>{blocked=false;sync();};
  document.addEventListener('pointerdown',unlock,{capture:true});
  document.addEventListener('keydown',unlock,{capture:true});
  new MutationObserver(sync).observe(game,{attributes:true,attributeFilter:['class']});
  new MutationObserver(sync).observe(app,{attributes:true,attributeFilter:['data-hotel-sleeping','data-game-paused']});
  if(sleepVeil)new MutationObserver(sync).observe(sleepVeil,{attributes:true,attributeFilter:['style','hidden']});
  sync();
}
