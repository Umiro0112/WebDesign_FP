import assert from 'node:assert/strict';
import fs from 'node:fs';
import {wordAt,localGloss,addPhrases,isEnglish} from '../js/hover-glossary.js?v=context-51';
addPhrases(JSON.parse(fs.readFileSync(new URL('../js/hover-phrases.json',import.meta.url))));
for(const [language,text,offset,word,meaning] of [
  ['Japanese','ご予約はございますか？',1,'ご予約','reservation (polite)'],
  ['Japanese','ご注文はお決まりですか？',2,'ご注文','meal order'],
  ['Spanish','Quiero comprar ropa.',16,'ropa','clothes'],
  ['French','Je voudrais une chambre.',18,'chambre','room'],
  ['German','Haben Sie Kopfschmerzen?',16,'Kopfschmerzen','headache'],
  ['Chinese','头痛用药',0,'头痛','headache'],
  ['Spanish','Quisiera té verde.',13,'té verde','green tea'],
]){const hit=wordAt(text,offset,language);assert.equal(hit.text,word);assert.equal(text.slice(hit.start,hit.end),word);assert.equal(localGloss(word,language),meaning);}
assert.equal(wordAt('？',0,'Japanese'),null);
assert.equal(isEnglish('recommendation','French'),true);
assert.equal(localGloss('ございます','Japanese'),'there is; we have (polite)');
let calls=0;
globalThis.localStorage={getItem:()=>null,setItem(){}};
globalThis.fetch=async()=>{calls++;return {ok:true,json:async()=>({responseStatus:200,responseData:{translatedText:'a test meaning'}})};};
const {englishGloss}=await import('../js/hover-translate.js');
assert.equal(await englishGloss('薬局','Japanese'),'pharmacy');assert.equal(calls,0);
const values=await Promise.all([englishGloss('inconnu','French'),englishGloss('inconnu','French')]);
assert.deepEqual(values,['a test meaning','a test meaning']);assert.equal(calls,1);
assert.equal(await englishGloss('inconnu','French'),'a test meaning');assert.equal(calls,1);
globalThis.fetch=async()=>{throw new Error('offline');};assert.equal(await englishGloss('unavailable-word','German'),null);
delete globalThis.localStorage;delete globalThis.fetch;
console.log('Hover English: five-language segmentation, compounds, original text offsets, local glosses, English filtering, cached/deduplicated lookup and offline handling passed.');
