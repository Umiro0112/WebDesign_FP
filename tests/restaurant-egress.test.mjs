import assert from 'node:assert/strict';
import {nearestFreePosition} from '../js/safe-position.js';
import {findWalkPath} from '../js/walk-path.js';
for(const [width,height]of [[1470,735],[430,742],[375,497],[932,300]]){
 const table={x:width*.46,y:height*.45,w:width*.24,h:height*.13};
 const guest={x:table.x+table.w+48,y:table.y+table.h/2,r:43};
 const blocked=p=>p.x<26||p.y<33||p.x>width-26||p.y>height-33||Math.hypot(p.x-guest.x,p.y-guest.y)<guest.r||p.x+18>table.x&&p.x-18<table.x+table.w&&p.y+25>table.y&&p.y-25<table.y+table.h;
 const original={x:Math.min(width-45,table.x+table.w+42),y:table.y+table.h/2};
 const safe=nearestFreePosition(original,{blocked,width,height});assert.ok(safe);assert.ok(!blocked(safe));
 assert.ok(findWalkPath({start:safe,target:{x:width*.5,y:height*.85},width,height,blocked,step:16}).length,'Exit route '+width);
 for(const inside of [{x:table.x+table.w/2,y:Math.min(height-45,table.y+table.h+42)},{x:guest.x,y:guest.y},{x:width-2,y:height-2}]){const p=nearestFreePosition(inside,{blocked,width,height});assert.ok(p&&!blocked(p),'recover '+width);}
}
assert.deepEqual(nearestFreePosition({x:50,y:50},{blocked:()=>false,width:100,height:100}),{x:50,y:50});
assert.equal(nearestFreePosition({x:1,y:1},{blocked:()=>true,width:5,height:5}),null);
console.log('Restaurant egress: overlapping guest, table, wall, desktop/mobile sizes, and reachable paths after recovery passed.');
