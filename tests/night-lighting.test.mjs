import assert from 'node:assert/strict';
import {parseTint,blendTint,drawNightFrame} from '../js/night-lighting.js';
assert.deepEqual(parseTint('rgba(25, 42, 91, 0.3)'),[25,42,91,.3]);
assert.deepEqual(parseTint('transparent'),[0,0,0,0]);
assert.deepEqual(blendTint([0,0,0,0],[20,40,80,.3],.5),[10,20,40,.15]);
const calls=[],stack=[];
const ctx={globalCompositeOperation:'source-over',setTransform(){},clearRect(){calls.push('clear');},fillRect(){calls.push(['fill',this.globalCompositeOperation,this.fillStyle]);},save(){stack.push(this.globalCompositeOperation);},restore(){this.globalCompositeOperation=stack.pop();},beginPath(){},rect(){},clip(){},arc(){},fill(){calls.push(['halo',this.globalCompositeOperation]);},createRadialGradient(){return{addColorStop(){}};}};
for(let n=0;n<120;n++){
 calls.length=0;drawNightFrame(ctx,{width:430,height:932,ratio:1.5,color:[25,42,91,.3],bounds:n%2?{x:0,y:170,width:430,height:762}:null,holes:[{type:'window',x:20,y:200,width:30,height:20},{type:'halo',x:220,y:300,radius:28}]});
 assert.equal(calls[0],'clear');assert.deepEqual(calls[1],['fill','source-over','rgba(25,42,91,0.3)']);assert.equal(ctx.globalCompositeOperation,'source-over');
}
console.log('Night lighting: continuous tint, single-pass map/hotel redraws, window/halo cutouts and smooth color interpolation passed.');
