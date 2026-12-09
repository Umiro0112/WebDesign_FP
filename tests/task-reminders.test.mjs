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
