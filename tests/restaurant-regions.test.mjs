import assert from 'node:assert/strict';
import {restaurantFor,regionalDishArt} from '../js/restaurant-regions.js';
import {restaurantMenu,menuCategories} from '../js/restaurant-menu.js';
import {findMenuItem} from '../js/restaurant.js';
import {L} from '../js/locale-core.js';
import {localGloss} from '../js/hover-glossary.js';
import {guestDialogue} from '../js/restaurant-guest-data.js';
import {localizedPractice} from '../js/locale-practice.js';
import {createPlayerState} from '../js/player-state.js';
assert.deepEqual(restaurantFor('Japanese').items,restaurantMenu);
assert.deepEqual(restaurantFor('Japanese').categories,menuCategories);
const sentences={Spanish:'Quisiera unas croquetas, por favor.',French:'Je voudrais un boeuf bourguignon, s’il vous plaît.',German:'Einmal Schnitzel, bitte.',Chinese:'请给我一份宫爆鸡丁。'};
const ordered=['gyoza','shoyu-ramen','shoyu-ramen','miso-ramen'];
for(const [i,language]of ['Spanish','French','German','Chinese'].entries()){
 const region=restaurantFor(language);assert.equal(region.items.length,15);assert.equal(new Set(region.items.map(x=>x.ja)).size,15);
 assert.equal(L('一番ラーメン',language),region.name);
 for(const [index,item]of region.items.entries()){
  assert.equal(item.price,restaurantMenu[index].price);assert.equal(item.type,restaurantMenu[index].type);
  assert.equal(L(restaurantMenu[index].ja,language),item.ja);
  assert.equal(findMenuItem(item.ja,language)?.id,item.id);
  assert.equal(findMenuItem(item.en,language)?.id,item.id);
  for(const alias of item.aliases)assert.equal(findMenuItem(alias.toUpperCase(),language)?.id,item.id,language+' '+alias);
  assert.equal(localGloss(item.ja,language),item.en);assert.match(regionalDishArt(item),/^<svg/);
 }
 assert.equal(findMenuItem(sentences[language],language)?.id,ordered[i]);
 assert.equal(findMenuItem('unavailable dish qzx999',language),null);
 const recommendation=guestDialogue(language,2,[0,1]).line;
 assert.ok(!/ramen|gyoza|拉面/i.test(recommendation));
 assert.ok(!/ramen|拉面/i.test(JSON.stringify(localizedPractice('restaurant',language))));
 const player=createPlayerState({now:()=>100000});player.restartJourney(language);player.change(-50,0);const before=player.snapshot().fullness;
 assert.equal(player.consume(region.items[0]),true);assert.equal(player.snapshot().fullness,before+40);
}
console.log('Four regional menus: 60 dishes, native/English aliases, accented and whole-sentence orders, contextual glosses, recommendations, practice, unchanged prices and meal effects passed.');
