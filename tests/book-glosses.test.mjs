import assert from 'node:assert/strict';
import fs from 'node:fs';
import {venueProducts} from '../js/venue-data.js';
import {bookTitleGlosses,bookEnglishDescription} from '../js/book-glosses.js';
import {addPhrases,localGloss,wordAt} from '../js/hover-glossary.js';
import {englishGloss} from '../js/hover-translate.js';
// Load the old phrase table after authored titles, as the browser does asynchronously.
addPhrases(JSON.parse(fs.readFileSync(new URL('../js/hover-phrases.json',import.meta.url))));
for(const language of ['Japanese','Spanish','French','German','Chinese']){
 const entries=bookTitleGlosses(language);assert.equal(entries.length,12);
 for(const [title,english]of entries){
  assert.equal(localGloss(title,language),english);assert.match(english,/^[A-Za-z]/);assert.ok(!/[ぁ-んァ-ヶ一-龯]/.test(english));
  assert.equal(await englishGloss(title,language),english);
  for(let i=0;i<title.length;i++){if(!/[\p{L}]/u.test(title[i]))continue;const hit=wordAt(title,i,language);assert.equal(hit.text,title,language+' '+title+' @'+i);assert.equal(hit.meaning||localGloss(hit.text,language),english);}
  if(language!=='Japanese')assert.ok(!/Tokyo|Japanese/.test(english),language+' '+title);
 }
 for(const book of venueProducts.filter(b=>b.venue==='bookstore'))assert.ok(!/[ぁ-んァ-ヶ一-龯]/.test(bookEnglishDescription(book,language)));
}
assert.equal(localGloss('本地设计','Chinese'),'Local Design');
assert.equal(localGloss('Guía de Madrid','Spanish'),'Madrid Travel Guide');
assert.equal(localGloss('Guide de Paris','French'),'Paris Travel Guide');
assert.equal(localGloss('Berlin-Reiseführer','German'),'Berlin Travel Guide');
assert.equal(localGloss('北京旅行指南','Chinese'),'Beijing Travel Guide');
console.log('Book glosses: all 60 titles, every character hover, regional English titles/descriptions and protection from stale Japanese phrase mappings passed.');
