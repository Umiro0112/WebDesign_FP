import assert from 'node:assert/strict';
import fs from 'node:fs';
const readModule=async name=>import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync(new URL('../js/'+name,import.meta.url))).toString('base64'));
const {createPlayerState,DAY_SECONDS,journeyClock,springCities,JOURNEY_SECONDS}=await readModule('player-state.js');
const {sleepOpacity,SLEEP_DURATION}=await readModule('hotel-sleep.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<.002,`${a} != ${b}`);
for(const language of Object.keys(springCities)){
  let time=1000,saved;const storage={getItem:()=>saved,setItem:(_,v)=>saved=v};
  const p=createPlayerState({now:()=>time,storage});p.restartJourney(language);
  const start=p.snapshot().journey.elapsed;
  for(let count=1;count<=3;count++){
    const plan=p.beginSleep();assert.equal(plan.count,count);assert.equal(plan.night,false);assert.equal(p.beginSleep().reason,'busy');
    time+=11000;p.sync();assert.ok(p.finishSleep(plan));assert.equal(p.finishSleep(plan),false);
    near(p.snapshot().journey.elapsed,start+count*DAY_SECONDS/12);
  }
  assert.equal(p.beginSleep().reason,'limit');
  const reload=createPlayerState({now:()=>time,storage});assert.equal(reload.beginSleep().reason,'limit');
  p.change(100,100);p.tick(DAY_SECONDS-90);p.change(100,100);assert.equal(p.beginSleep().count,1);
  // Both the evening and the pre-dawn part of the same travel day wake at 08:00.
  for(const hour of [22,3]){
    p.restartJourney(language);p.tick(((hour-8+24)%24)/24*DAY_SECONDS);p.change(100,100);
    const before=p.snapshot(),plan=p.beginSleep();assert.equal(plan.night,true);
    assert.equal(p.finishSleep(plan),true);near(journeyClock(p.snapshot().journey).hour,8);assert.equal(journeyClock(p.snapshot().journey).day,2);
    assert.ok(p.snapshot().fullness<before.fullness);assert.ok(p.snapshot().mood>before.mood-20);assert.equal(p.beginSleep().count,1);
  }
  p.restartJourney(language);const plan=p.beginSleep();p.setPaused(true);const before=p.snapshot();time+=60000;p.sync();near(p.snapshot().journey.elapsed,before.journey.elapsed);p.setPaused(false);assert.ok(p.finishSleep(plan));
  p.restartJourney(language);const cancelled=p.beginSleep();p.cancelSleep(cancelled);assert.equal(p.finishSleep(cancelled),false);
}
near(sleepOpacity(0),0);near(sleepOpacity(3500),.5);near(sleepOpacity(7000),1);near(sleepOpacity(8000),1);near(sleepOpacity(9500),.5);near(sleepOpacity(SLEEP_DURATION),0);
console.log('Hotel sleep passed: five languages, 2-hour naps, night/pre-dawn wake, daily cap/reload/reset, single completion, pause, hunger and fade timing.');
