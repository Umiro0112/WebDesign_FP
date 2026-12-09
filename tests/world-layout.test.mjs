import assert from 'node:assert/strict';
import {WORLD,buildingLayout,residentialBuildings,worldObstacles,verticalRoads,horizontalRoads,furniture} from '../js/world-layout.js';
import {residentialFacade} from '../js/neighborhood.js';
assert.equal(WORLD.width*WORLD.height,2500*1800*2);
assert.equal(residentialBuildings.length,10);assert.equal(buildingLayout.length,9);assert.equal(new Set(buildingLayout.map(x=>x.id)).size,9);
const obstacles=worldObstacles(),blocked=(x,y)=>x<22||y<27||x>WORLD.width-22||y>WORLD.height-27||obstacles.some(b=>x+22>b.x&&x-22<b.x+b.width&&y+27>b.y&&y-27<b.y+b.height);
for(const b of obstacles){assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=WORLD.width&&b.y+b.height<=WORLD.height,b.id+' stays on map');}
for(const b of [...buildingLayout,...residentialBuildings]){
 for(const x of verticalRoads)assert.ok(b.x+b.width<x||b.x>x+120,b.id+' clears vertical road');
 for(const y of horizontalRoads)assert.ok(b.y+b.height<y||b.y>y+120,b.id+' clears horizontal road');
}
// Flood the map with the actual player's padded collision footprint.
const step=20,cols=Math.floor(WORLD.width/step)+1,seen=new Set(),queue=[[Math.round(WORLD.start.x/step),Math.round(WORLD.start.y/step)]];
assert.ok(!blocked(WORLD.start.x,WORLD.start.y));
for(let i=0;i<queue.length;i++){const [gx,gy]=queue[i],key=gx+gy*cols;if(seen.has(key)||blocked(gx*step,gy*step))continue;seen.add(key);for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]])if(gx+dx>=0&&gx+dx<cols&&gy+dy>=0&&gy+dy<=WORLD.height/step)queue.push([gx+dx,gy+dy]);}
for(const b of buildingLayout){let reachable=false;for(let x=b.x+30;x<b.x+b.width-20;x+=20){const gx=Math.round(x/step),gy=Math.ceil((b.y+b.height+37)/step);if(seen.has(gx+gy*cols)&&gy*step-b.y-b.height<=58)reachable=true;}assert.ok(reachable,b.id+' has reachable entrance');}
for(const lang of ['Japanese','Spanish','French','German','Chinese'])for(const [i,b]of residentialBuildings.entries()){const svg=residentialFacade(b,lang,i);assert.match(svg,/facade-window/);assert.ok(!svg.includes('data-encounter'));}
assert.equal(furniture.vending.length,6);
console.log('Expanded map: exactly 2× area, nine reachable entrances, road clearance, safe spawn, ten localized residences and shared colliders passed.');
