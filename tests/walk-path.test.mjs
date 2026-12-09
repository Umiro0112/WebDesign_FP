import assert from 'node:assert/strict';
import {findWalkPath} from '../js/walk-path.js';
import {worldObstacles,WORLD,buildingLayout} from '../js/world-layout.js';
const obstacles=worldObstacles();
const blocked=p=>p.x<22||p.y<25||p.x>WORLD.width-22||p.y>WORLD.height-25||obstacles.some(b=>p.x+22>b.x&&p.x-22<b.x+b.width&&p.y+25>b.y&&p.y-25<b.y+b.height);
for(const b of buildingLayout){const path=findWalkPath({start:WORLD.start,target:{x:b.x+b.width/2,y:b.y+b.height+40},...WORLD,blocked});assert.ok(path.length,b.id);let prev=WORLD.start;for(const point of path){const count=Math.ceil(Math.hypot(point.x-prev.x,point.y-prev.y)/3);for(let i=1;i<=count;i++)assert.ok(!blocked({x:prev.x+(point.x-prev.x)*i/count,y:prev.y+(point.y-prev.y)*i/count}),b.id+' segment');prev=point;}}
const enclosed=p=>p.x<10||p.y<10||p.x>290||p.y>290||(p.x>120&&p.x<180);
assert.deepEqual(findWalkPath({start:{x:50,y:50},target:{x:250,y:50},width:300,height:300,blocked:enclosed}),[]);
console.log('Tap movement: paths to all nine buildings avoid inflated obstacles; unreachable target stops safely.');
