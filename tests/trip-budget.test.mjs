import assert from 'node:assert/strict';
import {createPlayerState,DAY_SECONDS,STARTING_MONEY} from '../js/player-state.js';
import {marketProducts} from '../js/market-data.js';
import {restaurantMenu} from '../js/restaurant-menu.js';
import {venueProducts} from '../js/venue-data.js';
import {gamePrice} from '../js/game-prices.js';
for(const language of ['Japanese','Spanish','French','German','Chinese']){
 let now=100000;const p=createPlayerState({now:()=>now});p.restartJourney(language);assert.equal(p.snapshot().money,700);
 const book=venueProducts.find(x=>x.id==='short-stories');
 let spent=gamePrice(9200,'hotel')+book.price;assert.ok(p.spend(spent));
 let completed=0,rewards=0,meals=0,minMoney=p.snapshot().money;
 const tick=n=>{now+=n*1000;p.sync();};
 for(let day=0;day<21;day++){
  tick(DAY_SECONDS/4);
  for(let meal=0;meal<2;meal++){
   const session=day*2+meal;
   // A 40-conversation itinerary: skip 8/40 and earn only 77.8% of all
   // available rewards (below the requested 80% income threshold).
   if(session<40&&session%5!==1){const amount=session%5===4?20:40;assert.ok(p.reward('budget-dialogue:'+session,amount));completed++;rewards+=amount;}
   let food=marketProducts.find(x=>x.id===(meal?'curry-rice':'shoyu-cup-noodles'));
   if(meal===1&&[4,12].includes(day))food=restaurantMenu[0];
   assert.ok(p.spend(food.price),language+' can afford meal '+day);spent+=food.price;assert.ok(p.consume(food));meals++;
   if(meal===0){assert.ok(p.consume(book));tick(DAY_SECONDS/2);}
  }
  minMoney=Math.min(minMoney,p.snapshot().money);tick(DAY_SECONDS/4);
 }
 assert.equal(completed,32);assert.equal(meals,42);assert.ok(rewards<=1440*.8);assert.equal(p.snapshot().journey.status,'won');assert.ok(minMoney>=0);assert.equal(p.snapshot().money,STARTING_MONEY+rewards-spent);
 console.log(`${language}: 21 days, ${completed}/40 dialogues, ${rewards}/1440 reward coins, 42 meals, hotel and reusable book; ending balance ${p.snapshot().money}.`);
}
