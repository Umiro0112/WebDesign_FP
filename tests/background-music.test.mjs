import assert from 'node:assert/strict';
import {initializeBackgroundMusic,musicVolume,createMusicPauseFader} from '../js/background-music.js';
import {sleepOpacity} from '../js/hotel-sleep.js';

const observers=[],listeners={},sleep={style:{opacity:'0'}},game={active:true,classList:{contains:()=>game.active}};
const audio={dataset:{},paused:true,currentTime:50,play(){this.paused=false;return Promise.resolve();},pause(){this.paused=true;}};
let mounted=false;
const app={dataset:{},querySelector(selector){return selector==='[data-game-bgm]'?(mounted?audio:null):selector==='[data-hotel-sleep]'?sleep:game;},append(){mounted=true;}};
globalThis.document={createElement:()=>audio,addEventListener:(name,callback)=>listeners[name]=callback};
globalThis.MutationObserver=class{constructor(callback){this.callback=callback;}observe(target){observers.push({target,callback:this.callback});}};
initializeBackgroundMusic(app);await Promise.resolve();await Promise.resolve();
assert.equal(audio.loop,true);assert.equal(audio.paused,false);assert.equal(audio.volume,.35);
assert.match(audio.src,/seth-martin-landstrom\.mp3$/);
const sync=()=>observers.find(x=>x.target===sleep).callback();
app.dataset.hotelSleeping='true';
for(const [ms,expected] of [[0,.35],[3500,.175],[7000,0],[7500,0],[9500,.175],[11000,.35]]){
  sleep.style.opacity=String(sleepOpacity(ms));sync();
  assert.ok(Math.abs(audio.volume-expected)<.00001,`sleep ${ms}ms`);
  assert.equal(audio.paused,false);
}
delete app.dataset.hotelSleeping;sync();assert.equal(audio.volume,.35);
game.active=false;observers.find(x=>x.target===game).callback();assert.equal(audio.paused,true);
game.active=true;listeners.pointerdown();assert.equal(audio.paused,false);assert.equal(audio.currentTime,50);
const count=observers.length;initializeBackgroundMusic(app);assert.equal(observers.length,count);
delete globalThis.document;delete globalThis.MutationObserver;
let clock=0,sequence=0,frames=new Map();const fadeAudio={volume:.35,paused:false,currentTime:42,pause(){this.paused=true;}};
let base=.35;const fader=createMusicPauseFader(fadeAudio,{getBaseVolume:()=>base,now:()=>clock,requestFrame:fn=>{frames.set(++sequence,fn);return sequence;},cancelFrame:id=>frames.delete(id)});
const advance=ms=>{clock+=ms;const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn(clock));};
fader.setPaused(true);assert.equal(fadeAudio.volume,.35);assert.equal(fadeAudio.paused,false);
advance(600);assert.ok(Math.abs(fadeAudio.volume-.175)<.00001);assert.equal(fadeAudio.paused,false);
advance(600);assert.equal(fadeAudio.volume,0);assert.equal(fadeAudio.paused,true);assert.equal(fadeAudio.currentTime,42);
fadeAudio.paused=false;fader.setPaused(false);assert.equal(fadeAudio.volume,0);advance(600);assert.ok(Math.abs(fadeAudio.volume-.175)<.00001);
fader.setPaused(true);const beforeReverse=fadeAudio.volume;assert.equal(fadeAudio.volume,beforeReverse);advance(1200);assert.equal(fadeAudio.volume,0);assert.equal(frames.size,0);
base=.1;fader.setPaused(false);advance(1200);assert.equal(fadeAudio.volume,.1,'sleep gain and pause gain compose');assert.equal(fadeAudio.currentTime,42);
console.log('Background music passed: loop, sleep fades, real-time pause/resume fades, stopped playhead, rapid reversal, combined sleep volume, exit/resume and one audio instance.');
