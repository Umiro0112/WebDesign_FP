import assert from 'node:assert/strict';
import {splitSentences,dialogueSentences,collectionWords} from '../js/phrase-collection.js?v=collection-57';
import {savePhrase,readSavedPhrases} from '../js/lesson.js?v=collection-52';
import {pronunciation} from '../js/pronunciation.js?v=collection-57';
for(const [language,text,count]of [['Japanese','ありがとうございます。またお越しください。',2],['Chinese','您好。请问有预订吗？',2],['Spanish','Hola. ¿Tiene una reserva?',2],['French','Bonjour. Vous avez réservé ?',2],['German','Guten Tag. Haben Sie reserviert?',2]]){assert.equal(splitSentences(text,language).length,count);assert.ok(collectionWords(language)[0]);}
globalThis.getComputedStyle=()=>({visibility:'visible'});
function element(text,{hidden=false,excluded=false}={}){return {innerText:text,getClientRects:()=>hidden?[]:[{}],closest:selector=>selector==='[lang]'?{getAttribute:()=> 'ja'}:excluded?{}:null};}
const primary=element('ご予約はございますか？'),choice=element('はい、予約しています。'),hidden=element('Hidden English',{hidden:true}),tokens=element('予約を',{excluded:true});
const root={querySelectorAll:selector=>selector.startsWith('.dialogue-primary')?[primary]:[choice,primary,hidden,tokens]};
assert.deepEqual(dialogueSentences(root,'Japanese'),['ご予約はございますか？','はい、予約しています。']);
delete globalThis.getComputedStyle;
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
savePhrase({language:'Japanese',phrase:'はい。',source:'ホテル'});savePhrase({language:'Japanese',phrase:'はい。'});savePhrase({language:'Chinese',phrase:'はい。'});
assert.equal(readSavedPhrases().length,2);assert.equal(readSavedPhrases()[0].source,'ホテル');
assert.match(await pronunciation('我想买衣服。','Chinese'),/wǒ.*xiǎng.*mǎi.*yī.*fu/);
for(const [language,text]of [['Spanish','Quiero comprar ropa.'],['French','Je cherche des vêtements.'],['German','Ich suche Kleidung.']]){const reading=await pronunciation(text,language);assert.match(reading,/^\/.+\/$/);assert.notEqual(reading,'/'+text+'/');}
delete globalThis.localStorage;
console.log('Collection: five languages, sentence splitting, staff-first ordering, all options, hidden/token exclusion, deduplication and local pinyin/IPA passed.');
