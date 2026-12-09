import assert from 'node:assert/strict';
import {L,otherLanguages,normalizeReply} from '../js/locale-core.js';
import {localizedPractice} from '../js/locale-practice.js';
import {dialoguePracticeData} from '../js/dialogue-practice-data.js';
import {guestNameReply,parseKaraokeReply,checkInSentence,karaokeSentence} from '../js/locale-answers.js';
import {conciergeSentence,conciergeText} from '../js/locale-concierge.js';
import {restaurantMenu} from '../js/restaurant-menu.js';
import {marketProducts} from '../js/market-data.js';
import {venueProducts} from '../js/venue-data.js';
import {mallProducts} from '../js/mall-data.js';
import {findMenuItem} from '../js/restaurant.js';
const examples={Spanish:['Me llamo Alex.','Somos dos.','Una hora, por favor.'],French:["Je m'appelle Alex.",'Nous sommes deux.','Une heure, s’il vous plaît.'],German:['Ich heiße Alex.','Wir sind zwei Personen.','Eine Stunde, bitte.'],Chinese:['我叫小林。','我们两个人。','订一个小时，谢谢。']};
for(const language of otherLanguages){
  const [name,party,duration]=examples[language];
  assert.equal(guestNameReply(name,language).valid,true,language+' full name sentence');
  assert.equal(guestNameReply('Alex',language).valid,false);
  assert.equal(guestNameReply('Alexです',language).valid,false);
  assert.equal(parseKaraokeReply(party,'party',language),2);
  assert.equal(parseKaraokeReply(duration,'duration',language),60);
  assert.equal(parseKaraokeReply('99','party',language),null);
  assert.equal(parseKaraokeReply('二人です','party',language),null);
  for(const sentence of [checkInSentence(language),karaokeSentence(language,'drink'),karaokeSentence(language,'one')])assert.equal(normalizeReply(sentence.tokens.slice().reverse().join('')),normalizeReply(sentence.answer));
  for(const kind of ['fit','refund']){const s=conciergeSentence(kind,language);assert.equal(normalizeReply(s.parts.slice().reverse().join('')),normalizeReply(s.answer));}
  assert.ok(!/[ぁ-んァ-ヶ]/.test(conciergeText('finish',language)));
  for(const [venue,source]of Object.entries(dialoguePracticeData)){
    const config=localizedPractice(venue,language);assert.notEqual(config,source);
    for(const step of config.steps){
      assert.ok(!/[ぁ-んァ-ヶ]/.test(step.staff.ja),language+' '+venue+' prompt');
      if(step.type==='build')assert.equal(normalizeReply(step.tokens.slice().reverse().join('')),normalizeReply(step.answer),language+' '+venue+' build');
      if(step.type==='input')assert.ok(step.accepted.includes(step.answer));
    }
    assert.notEqual(config.branch.prompt.ja,source.branch.prompt.ja,language+' '+venue+' branch');
  }
  for(const item of [...restaurantMenu,...marketProducts,...venueProducts,...mallProducts]){
    const name=L(item.ja,language);assert.ok(name&&!/[ぁ-んァ-ヶ]/.test(name),language+' product '+item.id);
    if(language!=='Chinese')assert.ok(!/[一-龯]/.test(name),language+' untranslated '+item.id);
  }
  for(const item of restaurantMenu)assert.equal(findMenuItem(L(item.ja,language),language)?.id,item.id,language+' order '+item.id);
  assert.equal(findMenuItem('totally unknown dish 999',language),null);
  for(const value of ['一泊 ¥98','2泊','502号室ですね。','お会計は55円です。','「カフェラテ」ですね。店内でお召し上がりですか？','こちらが「頭痛・痛み」の売り場です。お薬は表示をご確認のうえ、お選びください。'])assert.ok(!/[ぁ-んァ-ヶ]/.test(L(value,language)),language+' dynamic '+value);
}
assert.equal(L('ご注文はお決まりですか？','Japanese'),'ご注文はお決まりですか？');
assert.equal(guestNameReply('田中です','Japanese').valid,true);
console.log('Localization passed: four languages × nine conversation sets, complete-sentence names, local numeric replies, sentence order, every product name, restaurant matching, dynamic receipts and regional concierge phrases.');
