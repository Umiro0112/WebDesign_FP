import assert from 'node:assert/strict';
import {marketFor,marketProductById} from '../js/market-regions.js';
import {marketProducts,marketFixtures} from '../js/market-data.js';
import {L} from '../js/locale-core.js';
import {localGloss} from '../js/hover-glossary.js';
import {createInventoryStore} from '../js/inventory-store.js';
import {createPlayerState} from '../js/player-state.js';
import {venueProducts} from '../js/venue-data.js';
import {bookEnglishDescription} from '../js/bookstore.js';
import {marketShelf} from '../js/market-shelf.js';
assert.deepEqual(marketFor('Japanese').products,marketProducts);
for(const language of ['Japanese','Spanish','French','German','Chinese']){
 const {products,fixtures}=marketFor(language);assert.equal(products.length,21);assert.equal(fixtures.length,5);
 for(const fixture of fixtures){const items=products.filter(p=>p.fixture===fixture.id);assert.ok(items.length>=4);assert.ok(fixture.label);const html=marketShelf(fixture,items,0);assert.ok(html.includes(fixture.label));assert.ok(html.includes('lang="en" data-locale-ignore'));}
 for(const [i,item]of products.entries()){
  assert.equal(item.price,marketProducts[i].price);assert.equal(item.type,marketProducts[i].type);assert.equal(marketProductById(item.id,language),item);
  assert.equal(L(marketProducts[i].ja,language),item.ja);
  if(language!=='Japanese'){assert.ok(!/[ぁ-んァ-ヶ]/.test(item.ja+item.description));assert.equal(localGloss(item.ja,language),item.en);}
 }
 // Exercise the same item IDs through capacity, checkout cost and consumption.
 const bag=createInventoryStore(null,id=>marketProductById(id,language));const p=createPlayerState({now:()=>100000});p.restartJourney(language);
 const chosen=[products[4],products[8],products[12]];assert.ok(bag.add(chosen.map(x=>({productId:x.id,quantity:1}))));
 const cost=chosen.reduce((sum,x)=>sum+x.price,0);assert.ok(p.spend(cost));assert.equal(p.snapshot().money,700-cost);
 for(const item of chosen){assert.equal(p.consume(item),true);assert.equal(bag.remove(item.id),true);}
 for(const book of venueProducts.filter(x=>x.venue==='bookstore')){
  const english=bookEnglishDescription(book,language);assert.ok(/^[A-Za-z]/.test(english));assert.ok(!/[ぁ-んァ-ヶ一-龯]/.test(english));
  if(language!=='Japanese')assert.ok(!/Tokyo|Japanese/.test(english));
 }
}
assert.match(marketFor('Spanish').products[4].ja,/jamón/);
assert.match(marketFor('French').products[7].ja,/chocolat/);
assert.match(marketFor('German').products[7].ja,/Laugen/);
assert.match(marketFor('Chinese').products[4].ja,/肉包/);
console.log('Market regions: five maps, 105 products, 25 shelf labels, regional packaging, native names/descriptions, English glosses, purchase/use compatibility and every book blurb passed.');
