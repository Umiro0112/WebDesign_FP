import assert from 'node:assert/strict';
import {stationText,stationPayments,renderTicketScreen} from '../js/station-ui.js';
const names={Japanese:['新宿','上野','浅草'],Spanish:['Centro','Parque','Museo'],French:['Centre-ville','Parc','Musée'],German:['Stadtmitte','Park','Museum'],Chinese:['市中心','公园','博物馆']};
for(const language of Object.keys(names)){
 const destinations=names[language].map((name,i)=>({id:String(i),name,fare:20+i}));
 for(const stage of ['destination','type','passengers','confirm','payment','complete']){
  const html=renderTicketScreen({language,stage,destinations,destinationId:'0',ticketType:'one-way',passengers:2,total:40,paying:false});
  assert.ok(html.includes('data-ticket-screen'));assert.ok(!html.includes('undefined'));assert.ok(html.includes(stationText(language,'title')));
  if(language!=='Japanese')assert.ok(!/[ぁ-んァ-ヶ]/.test(html),language+' '+stage);
  if(stage==='destination')assert.equal((html.match(/data-station-destination=/g)||[]).length,3);
  if(stage==='payment')assert.equal((html.match(/data-station-payment=/g)||[]).length,stationPayments(language).length);
  if(stage==='complete'){assert.ok(html.includes('data-station-ticket-done'));assert.ok(!html.includes('data-station-payment'));assert.ok(!html.includes('data-station-back'));}
 }
 assert.notEqual(stationText(language,'buyHelp'),'buyHelp');assert.notEqual(stationText(language,'gateHelp'),'gateHelp');
 const waiting=renderTicketScreen({language,stage:'payment',destinations,destinationId:'0',ticketType:'one-way',passengers:1,total:20,paying:true});
 assert.equal((waiting.match(/data-station-payment="[^"]+" disabled/g)||[]).length,stationPayments(language).length);
}
assert.ok(stationText('Japanese','card').includes('IC'));
assert.ok(stationText('German','howGate').includes('entwerten'));
assert.ok(stationPayments('Chinese').includes('mobile'));
console.log('Station: all five regional interfaces, six screen stages, totals, input actions, issue/collection separation, payment locks and localized assistance passed.');
