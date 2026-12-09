import assert from 'node:assert/strict';
import {wordAt,localGloss,addPhrases} from '../js/hover-glossary.js?v=context-51';
import fs from 'node:fs';
addPhrases(JSON.parse(fs.readFileSync(new URL('../js/hover-phrases.json',import.meta.url))));
const cases=[
  ['Japanese','ご注文はお決まりですか？','お決まり','have you decided what to order?'],
  ['Japanese','ご注文を確認いたします。','確認','I will check your order'],
  ['Japanese','空室を確認いたします。','確認','I will check availability'],
  ['Japanese','テーブルにメニューがあります。','テーブル','table'],
  ['Japanese','試着してもいいですか？','し','may I try it on'],
  ['Japanese','どちらまで行かれますか？','どちら','where would you like to go'],
  ['Japanese','ラテはホットとアイス、どちらになさいますか？','どちら','which one (of the choices)'],
  ['Japanese','アイスや日用品を探しています。','アイス','ice cream'],
  ['Japanese','ラテはホットとアイス、どちらになさいますか？','アイス','iced (drink)'],
  ['French','La carte est sur la table.','est','is'],
  ['French','La carte est sur la table.','carte','menu'],
  ['French','Vous réglez par carte bancaire ?','carte','payment card'],
  ['French','La gare est à l’est.','l’est','east'],
  ['French','Vous prenez un café ?','prenez','would you like to have'],
  ['French','Je voudrais un billet aller simple.','simple','one-way (ticket)'],
  ['Spanish','La cuenta, por favor.','cuenta','bill; check'],
  ['Spanish','La carta está en la mesa.','carta','menu'],
  ['Spanish','Nos vemos mañana.','mañana','tomorrow'],
  ['Spanish','Por la mañana voy a comer.','mañana','in the morning'],
  ['German','Darf ich Ihre Bestellung aufnehmen?','aufnehmen','take your order'],
  ['German','Möchten Sie mit Karte bezahlen?','Karte','payment card'],
  ['German','Was steht auf der Karte?','Karte','menu'],
  ['German','Den Kaffee heiß oder auf Eis?','Eis','iced (drink)'],
  ['German','Ich suche Eis oder Reisebedarf.','Eis','ice cream'],
  ['Chinese','您想好点什么了吗？','点','what would you like to order'],
  ['Chinese','几点出发？','点','what time'],
  ['Chinese','我有点不舒服。','有点','a little; somewhat'],
  ['Chinese','跟您确认一下，点这些对吗？','确认','let me check with you'],
];
for(const [language,sentence,hover,meaning] of cases){
  const at=sentence.indexOf(hover);const result=wordAt(sentence,at,language);
  assert.ok(result,`${language}: ${sentence}`);
  assert.equal(result.meaning,meaning,`${language}: ${sentence} → ${hover}: ${result.text}`);
  assert.equal(sentence.slice(result.start,result.end),result.text);
}
// Every glyph of a loanword must select the complete loanword, never テ / ブ.
for(let at=0;at<4;at++)assert.equal(wordAt('テーブル',at,'Japanese').text,'テーブル');
assert.match(wordAt('し',0,'Japanese').meaning,/Verb stem/);
assert.match(wordAt('テ',0,'Japanese').meaning,/no standalone English meaning/);
for(const [language,text]of [['Japanese','申し込めませんでした。'],['Spanish','¿Podría aconsejarme otra alternativa?'],['French','Pourriez-vous préciser les conditions ?'],['German','Könnten Sie mir das näher erläutern?'],['Chinese','这项服务是否需要额外预约？']]){
  for(let i=0;i<text.length;i++){const w=wordAt(text,i,language);if(w&&!w.meaning){assert.ok(w.phraseFallback||w.text===text.trim(),`Unreviewed fragment: ${w.text}`);}}
}
console.log('Context glosses: reviewed Japanese service expressions, five-language homographs, complete loanwords, grammar fragments and sentence-level fallback passed.');
