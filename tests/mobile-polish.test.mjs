import assert from 'node:assert/strict';
import {marketGuide,marketGuideCopy} from '../js/market-guide.js';
import {bindHoldCircle,holdWords} from '../js/hold-circle.js';
for(const language of Object.keys(marketGuideCopy)){
 const copy=marketGuide(language);assert.equal(copy.requests.length,5);assert.equal(copy.arrivals.length,5);
 for(const id of ['snacks','fresh','instant','drinks','frozen']){const text=marketGuide(language,id).arrival;assert.ok(text);if(language!=='Japanese')assert.ok(!/[\u3040-\u30ff]/.test(text),language+id);}
}
const documentEvents={},windowEvents={};
globalThis.document={hidden:false,createElement:()=>({dataset:{}}),addEventListener:(name,fn)=>documentEvents[name]=fn};
globalThis.window={addEventListener:(name,fn)=>windowEvents[name]=fn};
globalThis.MutationObserver=class{observe(){}};
for(const [language,word]of Object.entries(holdWords)){
 const listeners={},children=[];let starts=0,stops=0;
 const target={tagName:'BUTTON',dataset:{},style:{},append:child=>children.push(child),setAttribute(){},setPointerCapture(){},addEventListener:(name,fn)=>listeners[name]=fn,getBoundingClientRect:()=>({left:0,right:80,top:0,bottom:80})};
 const app={dataset:{learningLanguage:language}};
 bindHoldCircle(app,target,{canStart:()=>true,start:()=>starts++,stop:()=>stops++});
 assert.equal(children.length,1);assert.equal(children[0].textContent,word);
 const down={button:0,pointerId:1,preventDefault(){},stopPropagation(){}};
 listeners.pointerdown(down);assert.equal(starts,1);listeners.pointerup();listeners.lostpointercapture();assert.equal(stops,1);
 listeners.pointerdown(down);listeners.pointermove({clientX:100,clientY:100});assert.equal(stops,2);
 app.dataset.gamePaused='true';listeners.pointerdown(down);assert.equal(starts,2);
 assert.equal(children[0].onclick,undefined);
}
console.log('Mobile polish: five-language guide flows, one hold caption per circle, release/cancel/drag-out behavior and pause protection passed.');
