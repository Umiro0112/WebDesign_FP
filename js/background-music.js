const BASE_VOLUME=.35;
export function musicVolume(sleeping,opacity){return BASE_VOLUME*(sleeping?1-Math.max(0,Math.min(1,Number(opacity)||0)):1);}

export function initializeBackgroundMusic(app){
  if(app.querySelector('[data-game-bgm]'))return;
  const audio=document.createElement('audio');
  audio.dataset.gameBgm='';audio.src=new URL('../assets/audio/seth-martin-landstrom.mp3',import.meta.url).href;
  audio.loop=true;audio.preload='auto';audio.hidden=true;audio.volume=BASE_VOLUME;app.append(audio);
  const game=app.querySelector('[data-screen="game"]'),sleepVeil=app.querySelector('[data-hotel-sleep]');
  let blocked=false,starting=false;
  function sync(){
    audio.volume=musicVolume(app.dataset.hotelSleeping==='true',sleepVeil?.style.opacity);
    if(!game.classList.contains('is-active')){audio.pause();return;}
    if(audio.paused&&!blocked&&!starting){
      starting=true;
      audio.play().catch(()=>{blocked=true;}).finally(()=>{starting=false;if(!game.classList.contains('is-active'))audio.pause();});
    }
  }
  // Browsers require a user gesture before audible playback; retry on interaction.
  const unlock=()=>{blocked=false;sync();};
  document.addEventListener('pointerdown',unlock,{capture:true});
  document.addEventListener('keydown',unlock,{capture:true});
  new MutationObserver(sync).observe(game,{attributes:true,attributeFilter:['class']});
  new MutationObserver(sync).observe(app,{attributes:true,attributeFilter:['data-hotel-sleeping']});
  if(sleepVeil)new MutationObserver(sync).observe(sleepVeil,{attributes:true,attributeFilter:['style','hidden']});
  sync();
}
