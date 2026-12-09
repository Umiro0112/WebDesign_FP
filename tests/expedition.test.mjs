import assert from 'node:assert/strict';
import fs from 'node:fs';
const source = fs.readFileSync(new URL('../js/player-state.js', import.meta.url), 'utf8');
const { createPlayerState, DAY_SECONDS, JOURNEY_SECONDS, journeyClock, springCities } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const near = (actual, expected) => assert.ok(Math.abs(actual-expected)<.002, `${actual} != ${expected}`);
for (const language of Object.keys(springCities)) {
  let time=1000;
  const p=createPlayerState({now:()=>time}); p.change(20,25); p.startJourney(language);
  time+=DAY_SECONDS*1000; p.sync();
  near(p.snapshot().fullness,20); near(p.snapshot().mood,76);
  assert.equal(p.snapshot().journey.status,'running');
}
let time=1000, saved=null;
const storage={getItem:()=>saved,setItem:(_,value)=>{saved=value},removeItem:()=>{}};
const p=createPlayerState({storage,now:()=>time});p.startJourney('Japanese');
time+=60000;p.sync();near(p.snapshot().journey.elapsed,60);
p.stopJourney();const stopped=p.snapshot();time+=9999999;p.sync();near(p.snapshot().journey.elapsed,stopped.journey.elapsed);near(p.snapshot().fullness,stopped.fullness);
p.startJourney('Japanese');time+=30000;p.sync();near(p.snapshot().journey.elapsed,90);
const reloaded=createPlayerState({storage,now:()=>time+600000});reloaded.sync();assert.equal(reloaded.snapshot().journey.status,'failed');
assert.equal(reloaded.consume({id:'ramen',type:'ramen'}),false);
const mood=createPlayerState({now:()=>1000});mood.startJourney('Chinese');mood.change(0,-74.99);mood.tick(1);assert.equal(mood.snapshot().journey.status,'failed');assert.ok(mood.snapshot().fullness>70);
const hungry=createPlayerState({now:()=>1000});hungry.startJourney('Chinese');hungry.change(-79.99,0);hungry.tick(1);assert.equal(hungry.snapshot().journey.status,'failed');assert.ok(hungry.snapshot().mood>70);
const rateAt=(elapsed)=>{const q=createPlayerState({now:()=>1000});q.restartJourney('Japanese');q.tick(elapsed);q.change(100,100);const before=q.snapshot();q.tick(1);return {food:before.fullness-q.snapshot().fullness,mood:before.mood-q.snapshot().mood};};
const day=rateAt(0),night=rateAt(225);near(night.food/day.food,1.6);near(night.mood/day.mood,1.8);
let clock=1000;const winner=createPlayerState({now:()=>clock});winner.startJourney('French');
for(let half=0;half<42;half++) {
  if(half%2===0)winner.change(0,24);
  clock+=DAY_SECONDS/2*1000;winner.sync();
  if(winner.snapshot().journey.status==='running')winner.consume({id:'ramen',type:'ramen'});
}
assert.equal(winner.snapshot().journey.status,'won');near(winner.snapshot().journey.elapsed,JOURNEY_SECONDS);assert.ok(winner.snapshot().fullness>0&&winner.snapshot().mood>0);
assert.equal(winner.continueJourney(),true);clock+=DAY_SECONDS*1000*100;winner.sync();assert.equal(winner.snapshot().journey.status,'endless');assert.ok(winner.snapshot().journey.elapsed>JOURNEY_SECONDS);
winner.restartJourney('German');assert.equal(winner.snapshot().money,1000);assert.equal(winner.snapshot().fullness,80);assert.equal(journeyClock(winner.snapshot().journey).hour,8);
const follower=createPlayerState({now:()=>time});follower.acceptExternal(p.snapshot());const sharedElapsed=follower.snapshot().journey.elapsed;
follower.stopJourney();p.acceptExternal(follower.snapshot());time+=600000;p.sync();near(p.snapshot().journey.elapsed,sharedElapsed);assert.equal(p.snapshot().journey.active,false);
console.log('Expedition passed: five spring profiles, 80/24 daily depletion, night multipliers, background catch-up, exit/resume, both failures, two-meal 21-day survival, victory, endless mode and restart.');
