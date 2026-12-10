import {L,normalizeReply} from './locale-core.js?v=neighbors-88';
export const nameHints={Japanese:'ヒント：「〇〇です。」と答えてみましょう。',Spanish:'Por ejemplo: «Me llamo Alex».',French:'Par exemple : «Je m’appelle Alex».',German:'Zum Beispiel: „Ich heiße Alex.“',Chinese:'例如：“我叫小林。”'};
export function guestNameReply(value,language){
  const text=String(value).normalize('NFKC').trim();
  if(language==='Japanese')return {valid:text.includes('です'),name:text.replace(/です[。.!！\s]*$/,'')};
  const patterns={Spanish:/^(?:me llamo|soy|la reserva est[aá] a nombre de)\s+(.+)/iu,French:/^(?:je m['’]appelle|mon nom est|c['’]est au nom de)\s+(.+)/iu,German:/^(?:ich hei(?:ß|ss)e|mein name ist|die reservierung l[aä]uft auf)\s+(.+)/iu,Chinese:/^(?:我叫|我是|我的名字是|预订人是)\s*(.+)/u};
  const match=text.match(patterns[language]||patterns.Spanish),name=match?.[1]?.replace(/[。.!！\s]+$/,'')||'';
  return {valid:Boolean(match&&/[\p{L}]/u.test(name)),name};
}
export function checkInSentence(language){
  const parts={Japanese:['チェックインを','お願いします。'],Spanish:['Quisiera','hacer','el registro.'],French:['Je voudrais','m’enregistrer,','s’il vous plaît.'],German:['Ich möchte','bitte','einchecken.'],Chinese:['我想','办理','入住。']}[language];
  return {answer:parts.join(language==='Japanese'||language==='Chinese'?'':' '),tokens:[...parts].reverse()};
}
export function karaokeSentence(language,plan){
  const drink=plan==='drink'?L('ドリンクバー',language):L('ワンドリンク',language);
  const phrase={Spanish:plan==='drink'?'el paquete de bebidas':'una bebida',French:plan==='drink'?'le forfait boissons':'une boisson',German:plan==='drink'?'das Getränkepaket':'ein Getränk'}[language];
  const parts={Japanese:[drink,'を','お願いします'],Spanish:['Quiero',phrase+',','por favor.'],French:['Je voudrais',phrase+',','s’il vous plaît.'],German:['Ich nehme',phrase+',','bitte.'],Chinese:['我选',drink,'，谢谢。']}[language];
  return {answer:parts.join(language==='Japanese'||language==='Chinese'?'':' '),tokens:[...parts].reverse()};
}
export function parseKaraokeReply(value,kind,language){
  const raw=String(value).normalize('NFKC').toLowerCase(),text=normalizeReply(raw);
  if(kind==='party'){
    if(/^[1-4]$/.test(text))return Number(text);
    const words={Spanish:[['una','uno','un'],['dos'],['tres'],['cuatro']],French:[['une','un'],['deux'],['trois'],['quatre']],German:[['eine','einer','eins','ein'],['zwei'],['drei'],['vier']],Chinese:[['一人','一个人','一位','1人','1位'],['两人','两个人','二位','两位','2人','2位'],['三人','三个人','三位','3人','3位'],['四人','四个人','四位','4人','4位']]}[language];
    if(!words)return null;
    const tokens=raw.normalize('NFKD').replace(/\p{M}/gu,'').split(/[^\p{L}\p{N}]+/u);
    const matches=words.map((list,i)=>({n:i+1,ok:language==='Chinese'?list.some(w=>text.includes(w)):tokens.includes(String(i+1))||list.some(w=>tokens.includes(w))})).filter(x=>x.ok);
    return matches.length===1?matches[0].n:null;
  }
  if(['30','60','120'].includes(text))return Number(text);
  const variants={Spanish:[['media hora','treinta minutos','30 minutos'],['una hora','1 hora','sesenta minutos','60 minutos'],['dos horas','2 horas','ciento veinte minutos','120 minutos']],French:[['demi heure','demie heure','trente minutes','30 minutes'],['une heure','1 heure','soixante minutes','60 minutes'],['deux heures','2 heures','cent vingt minutes','120 minutes']],German:[['halbe stunde','dreißig minuten','dreissig minuten','30 minuten'],['eine stunde','1 stunde','sechzig minuten','60 minuten'],['zwei stunden','2 stunden','hundertzwanzig minuten','120 minuten']],Chinese:[['半小时','半个小时','三十分钟','30分钟'],['一小时','一个小时','1小时','六十分钟','60分钟'],['两小时','两个小时','二小时','2小时','一百二十分钟','120分钟']]}[language];
  if(!variants)return null;const matches=variants.map((list,i)=>({n:[30,60,120][i],ok:list.some(v=>text.includes(normalizeReply(v)))})).filter(x=>x.ok);return matches.length===1?matches[0].n:null;
}
const orderWords={Spanish:{'draft-beer':['cerveza'],'fried-rice':['arroz frito'],gyoza:['gyozas','gyoza'],karaage:['pollo frito'],yakitori:['brochetas'],cola:['cola']},French:{'draft-beer':['bière','biere'],'fried-rice':['riz sauté'],gyoza:['gyozas','gyoza'],karaage:['poulet frit'],yakitori:['brochettes'],cola:['cola']},German:{'draft-beer':['Bier'],'fried-rice':['gebratener Reis'],gyoza:['Gyoza'],karaage:['Hähnchen'],yakitori:['Hähnchenspieße'],cola:['Cola']},Chinese:{'draft-beer':['啤酒'],'fried-rice':['炒饭'],gyoza:['饺子','煎饺'],karaage:['炸鸡'],yakitori:['鸡肉串'],cola:['可乐']}};
export function localizedOrderAliases(item,language){return language==='Japanese'?[item.ja,item.en,...item.aliases||[]]:[L(item.ja,language),...(orderWords[language]?.[item.id]||[]),...(['shoyu-ramen','miso-ramen','tonkotsu-ramen'].includes(item.id)?[item.id.split('-')[0]]:[])];}
