import assert from 'node:assert/strict';
import {interiorBlocker} from '../js/interior-tap.js';
import {findWalkPath} from '../js/walk-path.js';
const room={clientWidth:430,clientHeight:830};
const fixture=(x,y,w,h,kind='')=>({offsetLeft:x,offsetTop:y,offsetWidth:w,offsetHeight:h,matches:s=>s===kind});
const blocked=interiorBlocker(room,[fixture(80,300,140,100)]);
assert.equal(blocked({x:15,y:500}),true);
assert.equal(blocked({x:215,y:350}),true);
assert.equal(blocked({x:300,y:500}),false);
for(const target of [{x:76,y:350},{x:150,y:350},{x:215,y:600}]){
 const start={x:354,y:415},path=findWalkPath({start,target,width:430,height:830,step:16,blocked});assert.ok(path.length);
 let previous=start;for(const point of path){const n=Math.ceil(Math.hypot(point.x-previous.x,point.y-previous.y));for(let i=1;i<=n;i++)assert.equal(blocked({x:previous.x+(point.x-previous.x)*i/n,y:previous.y+(point.y-previous.y)*i/n}),false);previous=point;}
}
const circle=interiorBlocker(room,[fixture(200,200,34,34,'.restaurant-local-guest')]);
assert.equal(circle({x:200,y:200}),true);assert.equal(circle({x:245,y:200}),false);
const stool=interiorBlocker(room,[fixture(160,120,48,48,'.restaurant-stool')]);
assert.equal(stool({x:184,y:144}),true);assert.equal(stool({x:250,y:144}),false);
console.log('Interior tap routing: room boundaries, table detours, occupied targets, and round guest/stool collisions passed.');
