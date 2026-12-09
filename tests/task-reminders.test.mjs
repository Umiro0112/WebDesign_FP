import assert from 'node:assert/strict';
import fs from 'node:fs';
const {taskReminders}=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync(new URL('../js/task-reminders.js',import.meta.url))).toString('base64'));
for(const language of ['Japanese','Chinese','Spanish','French','German']){
  const state={journey:{active:true,status:'running'},fullness:80,mood:80};
  assert.equal(taskReminders(state,'day',language).tasks.length,0);
  assert.deepEqual(taskReminders(state,'night',language).tasks.map(t=>t.kind),['night']);
  state.fullness=30;assert.deepEqual(taskReminders(state,'day',language).tasks.map(t=>t.kind),['food']);
  const warnings=[30,20,10].map(v=>{state.fullness=v;return taskReminders(state,'day',language).tasks[0].text;});assert.equal(new Set(warnings).size,3);
  state.mood=20;assert.deepEqual(taskReminders(state,'night',language).tasks.map(t=>t.kind),['night','food','mood']);
  state.fullness=31;assert.deepEqual(taskReminders(state,'day',language).tasks.map(t=>t.kind),['mood']);
  state.journey.active=false;assert.equal(taskReminders(state,'night',language).tasks.length,0);
}
console.log('Task reminders passed: five languages, night, all thresholds, combined alerts, recovery and inactive journey.');
for(const language of ['Japanese','Chinese','Spanish','French','German']){
 const state={journey:{active:true,status:'running',elapsed:0},fullness:80,mood:80,rewards:{}};
 assert.deepEqual(taskReminders(state,'morning',language).tasks.map(x=>x.kind),['hotel']);
 state.rewards['hotel:checkin']=0;assert.equal(taskReminders(state,'morning',language).tasks.length,0);
 state.journey.elapsed=60;assert.deepEqual(taskReminders(state,'day',language).tasks.map(x=>x.kind),['food']);
 state.journey.lastFoodAt=58;assert.equal(taskReminders(state,'day',language).tasks.length,0);
 state.journey.elapsed=150;assert.deepEqual(taskReminders(state,'dusk',language).tasks.map(x=>x.kind),['food']);
 state.journey.lastFoodAt=145;assert.equal(taskReminders(state,'dusk',language).tasks.length,0);
 state.fullness=20;assert.equal(taskReminders(state,'dusk',language).tasks.filter(x=>x.kind==='food').length,1);
 state.fullness=80;state.journey.elapsed=420;assert.equal(taskReminders(state,'day',language).tasks.filter(x=>x.kind==='food').length,1);
 delete state.rewards['hotel:checkin'];assert.ok(!taskReminders(state,'day',language).tasks.some(x=>x.kind==='hotel'));
}
const {createPlayerState}=await import('../js/player-state.js');
const memory=new Map(),storage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
const state=createPlayerState({storage,now:()=>1000});state.startJourney('Chinese');state.tick(60);state.consume({id:'water',type:'drink'});assert.equal(state.snapshot().journey.lastFoodAt,undefined);state.consume({id:'energy-bar',type:'food'});assert.equal(state.snapshot().journey.lastFoodAt,60);assert.equal(createPlayerState({storage,now:()=>1000}).snapshot().journey.lastFoodAt,60);state.restartJourney('Chinese');assert.equal(state.snapshot().journey.lastFoodAt,undefined);
console.log('Meal missions passed: five languages, first-day check-in, midday/dinner windows, food vs drinks, no duplicate warning, daily reset and saved eating history.');
