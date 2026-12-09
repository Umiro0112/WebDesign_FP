import assert from 'node:assert/strict';
import {buildingLayout,WORLD} from '../js/world-layout.js';
import {blocksMapSpace,isTypingControl,pickEncounter} from '../js/map-interaction.js?v=entry-60';
function focus(kind,{hidden=false,visible=true}={}){return {matches:selector=>selector.includes(kind),closest:()=>hidden?{}:null,getClientRects:()=>visible?[{}]:[],isContentEditable:kind==='contenteditable'};}
assert.equal(blocksMapSpace(focus('button',{hidden:true})),false,'a closed panel must release Space');
assert.equal(blocksMapSpace(focus('button',{visible:false})),false,'a hidden interior button must release Space');
assert.equal(blocksMapSpace(focus('button')),true,'visible keyboard controls keep native activation');
assert.equal(blocksMapSpace(focus('select')),true);
assert.equal(isTypingControl(focus('input')),true);
assert.equal(isTypingControl(focus('contenteditable')),true);
const buildings=buildingLayout.map(({id,x,y,width,height})=>({dataset:{encounter:id},rect:{left:x,top:y,right:x+width,bottom:y+height}}));
for(const building of buildings){for(const side of ['left','right','bottom']){const r=building.rect,p=side==='bottom'?{x:(r.left+r.right)/2,y:r.bottom+35}:side==='left'?{x:r.left-35,y:(r.top+r.bottom)/2}:{x:r.right+35,y:(r.top+r.bottom)/2};if(p.x<20||p.x>WORLD.width-20||p.y>WORLD.height-20)continue;const passerby={dataset:{encounter:'passerby'},rect:{left:p.x-3,right:p.x+3,top:p.y-3,bottom:p.y+3}};assert.equal(pickEncounter([...buildings,passerby],p,x=>x.rect),building,building.dataset.encounter+' / '+side);}}
assert.equal(pickEncounter(buildings,WORLD.start,x=>x.rect),null);
console.log('Map entry: hidden panel/interior focus, editable controls, visible buttons, nine buildings and nearby pedestrian priority passed.');
