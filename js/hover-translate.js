import {localGloss,languageCode} from './hover-glossary.js?v=neighbors-88';
const memory=new Map(),pending=new Map();
const CACHE_KEY='neighborhood-english-glosses-context-v2';
try{for(const [k,v] of JSON.parse(localStorage.getItem(CACHE_KEY)||'[]'))if(typeof k==='string'&&typeof v==='string')memory.set(k,v);}catch{}
export async function englishGloss(text,language,context=''){
  const local=localGloss(text,language,context);if(local)return local;
  const key=language+':'+text.toLocaleLowerCase()+':'+context.toLocaleLowerCase();if(memory.has(key))return memory.get(key);
  if(pending.has(key))return pending.get(key);
  const promise=(async()=>{
    try{
      const url=new URL('https://api.mymemory.translated.net/get');url.search=new URLSearchParams({q:text,langpair:languageCode[language]+'|en'});
      const response=await fetch(url,{signal:AbortSignal.timeout(6000),credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)return null;const data=await response.json();
      if(Number(data.responseStatus)!==200||data.quotaFinished)return null;
      const value=data.responseData?.translatedText;
      if(!value||value.toLocaleLowerCase()===text.toLocaleLowerCase())return null;
      memory.set(key,value);if(memory.size>800)memory.delete(memory.keys().next().value);
      try{localStorage.setItem(CACHE_KEY,JSON.stringify([...memory]));}catch{}
      return value;
    }catch{return null;}finally{pending.delete(key);}
  })();pending.set(key,promise);return promise;
}
