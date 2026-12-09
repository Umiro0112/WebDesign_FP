import assert from 'node:assert/strict';
import {restaurantGuestCopy,guestDialogue} from '../js/restaurant-guest-data.js';
for(const language of ['Japanese','Spanish','French','German','Chinese']){
 const copy=restaurantGuestCopy[language];assert.ok(copy.name&&copy.talk&&copy.finish);
 for(let first=0;first<2;first++)for(let response=0;response<3;response++)for(let plan=0;plan<3;plan++)for(let learning=0;learning<3;learning++){
  const answers=[first,response,plan,learning];
  for(let step=0;step<=4;step++){const node=guestDialogue(language,step,answers);assert.equal(node.choices.length,[2,3,3,3,0][step]);assert.ok(node.line.length>12);assert.ok(!node.line.includes('undefined'));if(language!=='Japanese')assert.ok(!/[ぁ-ゖァ-ヶ]/u.test(node.line));}
  assert.ok(guestDialogue(language,2,answers).line.includes(copy.recommendation[response]));
  assert.ok(guestDialogue(language,3,answers).line.includes(copy.suggestions[plan]));
  assert.equal(guestDialogue(language,4,answers).line,copy.goodbye[learning]);
 }
}
console.log('Restaurant guest: five localized four-round chats, 54 paths each, travel replies, three choices, contextual branches and final replies passed.');
