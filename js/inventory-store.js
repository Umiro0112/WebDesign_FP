import {productById} from './catalog.js?v=neighbors-88';
import {starterItemIds} from './travel-items.js?v=stay-36';
export const INVENTORY_KEY='neighborhood-item-inventory';
export function createInventoryStore(storage,lookup=productById){
  let stacks=[],pending=[];
  const total=()=>stacks.reduce((n,s)=>n+s.quantity,0),has=id=>stacks.some(s=>s.productId===id),item=id=>stacks.find(s=>s.productId===id);
  function save(){try{storage?.setItem(INVENTORY_KEY,JSON.stringify({version:2,stacks,starterPending:pending}));}catch{}}
  function seed(){for(const id of [...pending]){if(has(id)){pending=pending.filter(p=>p!==id);continue;}if(total()>=10)break;stacks.push({productId:id,quantity:1});pending=pending.filter(p=>p!==id);}}
  function load(){let raw=null;try{raw=JSON.parse(storage?.getItem(INVENTORY_KEY)||'null');}catch{}
    const source=Array.isArray(raw)?raw:Array.isArray(raw?.stacks)?raw.stacks:[];
    stacks=[];for(const entry of source){if(!entry||!lookup(entry.productId)||!Number.isFinite(Number(entry.quantity))||Number(entry.quantity)<1)continue;const quantity=Math.min(10-total(),lookup(entry.productId).protected?1:Math.floor(Number(entry.quantity)));if(quantity<1||has(entry.productId))continue;stacks.push({productId:entry.productId,quantity,...(entry.data&&typeof entry.data==='object'?{data:entry.data}:{})});}
    pending=raw?.version===2?(Array.isArray(raw.starterPending)?raw.starterPending:[]).filter(id=>starterItemIds.includes(id)):[...starterItemIds];seed();save();
  }
  const valid=entries=>Array.isArray(entries)&&entries.every(e=>lookup(e.productId)&&Number.isInteger(e.quantity)&&e.quantity>0&&!lookup(e.productId).protected);
  const canAdd=entries=>valid(entries)&&total()+entries.reduce((n,e)=>n+e.quantity,0)<=10;
  function add(entries){if(!canAdd(entries))return false;for(const entry of entries){const existing=item(entry.productId);if(existing)existing.quantity+=entry.quantity;else stacks.push({...entry});}save();return true;}
  function grant(id,data={}){if(!lookup(id))return false;if(has(id))return true;if(total()>=10)return false;stacks.push({productId:id,quantity:1,data});save();return true;}
  function remove(id,{allowProtected=false}={}){const entry=item(id);if(!entry||lookup(id).protected&&!allowProtected)return false;entry.quantity--;if(entry.quantity===0)stacks=stacks.filter(s=>s!==entry);seed();save();return true;}
  function refresh(){try{if(storage&&storage.getItem(INVENTORY_KEY)===null){load();return true;}}catch{}return false;}
  load();return {get stacks(){return stacks;},total,has,item,canAdd,add,grant,remove,refresh};
}
