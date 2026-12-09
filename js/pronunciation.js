const memory=new Map();let japanese,ipa;
try{for(const entry of JSON.parse(localStorage.getItem('neighborhood-readings-v3')||'[]'))memory.set(...entry);}catch{}
async function japaneseTokenizer(){
  if(!japanese)japanese=import('../vendor/kuromoji/kuromoji.js').then(()=>new Promise((resolve,reject)=>globalThis.kuromoji.builder({dicPath:new URL('../vendor/kuromoji/dict/',import.meta.url).pathname}).build((error,tokenizer)=>error?reject(error):resolve(tokenizer)))).catch(error=>{japanese=null;throw error;});
  return japanese;
}
export async function pronunciation(text,language){
  const key=language+':'+text;if(memory.has(key))return memory.get(key);
  let reading;
  if(language==='Japanese'){
    const [tokenizer,{toRomaji}]=await Promise.all([japaneseTokenizer(),import('../vendor/wanakana/index.js')]);
    const parts=[];let prefix=false;
    for(const t of tokenizer.tokenize(text)){let value=toRomaji(t.pronunciation||t.reading||t.surface_form);if(t.pos==='助詞'&&t.surface_form==='は')value='wa';if(t.pos==='助詞'&&t.surface_form==='へ')value='e';if(t.pos==='助詞'&&t.surface_form==='を')value='o';const attach=prefix||(t.pos==='助動詞'&&!/^(です|だ|でした|でしょう|だった)$/.test(t.surface_form))||t.pos_detail_1==='接続助詞'||(t.pos==='動詞'&&t.pos_detail_1==='非自立');if(attach&&parts.length)parts[parts.length-1]+=value;else parts.push(value);prefix=t.pos==='接頭詞';}
    reading=parts.join(' ').replace(/\s+([。、！？,.!?])/g,'$1').replace(/。/g,'.').replace(/、/g,',');
  }else if(language==='Chinese'){
    const {pinyin}=await import('../vendor/pinyin-pro/esm/index.mjs');reading=pinyin(text,{toneType:'symbol',nonZh:'consecutive'});
  }else{
    if(!ipa)ipa=import('../vendor/ephone/ephone.js').then(async m=>m.default([m.roa,m.gmw]));
    const engine=await ipa;engine.setVoice({Spanish:'es',French:'fr',German:'de'}[language]);reading='/'+engine.textToIpa(text).trim()+'/';
  }
  memory.set(key,reading);try{localStorage.setItem('neighborhood-readings-v3',JSON.stringify([...memory].slice(-600)));}catch{}
  return reading;
}
