import {phraseRows} from './locale-phrases.js?v=stay-36';
import {registerProducts} from './locale-products.js?v=neighbors-88';
import {extraRows} from './locale-extra.js?v=stay-36';
import {practiceRows} from './locale-practice-phrases.js?v=stay-36';
export const localeCodes={Japanese:'ja',Spanish:'es',French:'fr',German:'de',Chinese:'zh'};
export const otherLanguages=['Spanish','French','German','Chinese'];
const dictionary=new Map();
export function register(source,values){if(source&&values.length===4)dictionary.set(source,values);}
for(const row of (phraseRows+'\n'+extraRows+'\n'+practiceRows).trim().split('\n')){const [source,...values]=row.split('|');register(source,values);}
registerProducts(register);
export function activeLanguage(){return typeof document==='undefined'?'Japanese':document.querySelector('#app')?.dataset.learningLanguage||'Japanese';}
export function normalizeReply(value){return String(value||'').normalize('NFKD').toLocaleLowerCase().replace(/[\p{M}\p{P}\p{Z}\s]/gu,'');}
const unitRows={table:['Mesa','Table','Tisch','桌'],counter:['Barra','Comptoir','Tresen','吧台座位'],platform:['Andén','Quai','Gleis','站台'],people:['personas','personnes','Personen','人'],minutes:['min','min','Min.','分钟'],nights:['noches','nuits','Nächte','晚'],seconds:['s','s','Sek.','秒']};
export function L(value,language=activeLanguage()){
  const original=String(value??'');if(language==='Japanese')return original;
  const index=otherLanguages.indexOf(language);if(index<0)return original;
  const s=original.trim();if(!s)return original;
  const exact=dictionary.get(s);if(exact)return original.replace(s,exact[index]);
  let m;
  if((m=s.match(/^(.+) × (\d+)泊$/)))return `${L(m[1],language)} × ${L(m[2]+'泊',language)}`;
  if((m=s.match(/^一泊\s*(.+)$/)))return `${m[1]} ${['por noche','par nuit','pro Nacht','每晚'][index]}`;
  if((m=s.match(/^(.+)をお願いします。$/)))return ['Quisiera '+L(m[1],language)+', por favor.','Je voudrais '+L(m[1],language)+', s’il vous plaît.','Ich hätte gern '+L(m[1],language)+', bitte.','请给我'+L(m[1],language)+'，谢谢。'][index];
  if((m=s.match(/^「(.+)」ですね。店内でお召し上がりですか？$/)))return L(m[1],language)+' · '+L('店内でお召し上がりですか？',language);
  if((m=s.match(/^お会計は(.+)円です。$/)))return ['Son '+m[1]+' ◈, por favor.','Cela fait '+m[1]+' ◈.','Das macht '+m[1]+' ◈.','一共'+m[1]+' ◈。'][index];
  if((m=s.match(/^こちらが「(.+)」の売り場です。(.*)$/)))return [L(m[1],language),L(m[2],language)].join(' · ');
  if((m=s.match(/^(受け取りました|選びました)：(.+)$/)))return [L(m[1],language),L(m[2],language)].join(': ');
  if((m=s.match(/^(歌唱中|一時停止) (\d+%)$/)))return L(m[1],language)+' '+m[2];
  if((m=s.match(/^(\d+)番線の改札へお進みください$/)))return ['Ve al acceso del andén '+m[1]+'.','Dirigez-vous vers l’accès au quai '+m[1]+'.','Gehen Sie zum Zugang zu Gleis '+m[1]+'.','请前往'+m[1]+'站台的检票口。'][index];
  if((m=s.match(/^(\d+)番テーブル$/)))return `${unitRows.table[index]} ${m[1]}`;
  if((m=s.match(/^カウンター席\s*(\d+)$/)))return `${unitRows.counter[index]} ${m[1]}`;
  if((m=s.match(/^(\d+)番線(?:ですね。|、(.+)です。)?$/)))return `${unitRows.platform[index]} ${m[1]}${m[2]?' · '+L(m[2],language):''}`;
  if((m=s.match(/^(\d+)号室ですね。$/)))return ['La habitación '+m[1]+', ¿verdad?','La chambre '+m[1]+', c’est bien ça.','Zimmer '+m[1]+', richtig.','是'+m[1]+'号房，对吗？'][index];
  if((m=s.match(/^(\d+)(?:名様|名|人|分|泊|秒)$/))){const unit=/名|人/.test(s)?'people':/分/.test(s)?'minutes':/泊/.test(s)?'nights':'seconds';const singular={people:['persona','personne','Person','人'],nights:['noche','nuit','Nacht','晚']};return `${m[1]} ${m[1]==='1'&&singular[unit]?singular[unit][index]:unitRows[unit][index]}`;}
  if((m=s.match(/^お一人様\s*(.+)$/)))return [['Por persona','Par personne','Pro Person','每人'][index],m[1]].join(' ');
  if((m=s.match(/^次の電車：(.+)秒$/)))return [['Próximo tren','Prochain train','Nächster Zug','下一班车'][index],`${m[1]} ${unitRows.seconds[index]}`].join(': ');
  if((m=s.match(/^(.+)方面$/)))return [['Hacia','Direction','Richtung','开往'][index],L(m[1],language)].join(' ');
  if((m=s.match(/^(.+)に到着しました。$/)))return ['Llegada a '+L(m[1],language)+'.','Arrivée à '+L(m[1],language)+'.','Ankunft: '+L(m[1],language)+'.','已到达'+L(m[1],language)+'。'][index];
  if((m=s.match(/^「(.+)」を(?:かごに入れました。|選びました。)レジでお会計をお願いします。$/)))return [L(m[1],language),['añadido a la cesta. Pasa por caja para pagar.','ajouté au panier. Passez à la caisse pour régler.','im Warenkorb. Bitte an der Kasse bezahlen.','已放入购物篮，请到收银台结账。'][index]].join(' ');
  if((m=s.match(/^「(.+)」を一点ですね。(.+?)(?:円|◈)です。こちらでよろしいですか？$/)))return [L(m[1],language),m[2]+' ◈',L('こちらでよろしいですか？',language)].join(' · ');
  if((m=s.match(/^(.+)をお選びください。$/)))return [['Elige','Choisissez','Wählen Sie','请选择'][index],L(m[1],language)].join(' ');
  if((m=s.match(/^(?:合計|買い物かご)\s+(.+)$/)))return `${L(s.startsWith('合計')?'合計':'買い物かご',language)} ${m[1]}`;
  if((m=s.match(/^お預かり済み\s+(.+)\s*[／/]\s*追加のお支払いはありません。$/)))return `${L('お預かり済み',language)} ${m[1]} · ${['No hay ningún importe adicional.','Aucun supplément à régler.','Kein weiterer Betrag fällig.','没有额外费用。'][index]}`;
  if(s.includes(' · ')||s.includes('・')||s.includes('　'))return s.split(/( · |・|　)/).map(part=>/^( · |・|　)$/.test(part)?part:part.trim()?L(part,language):part).join('');
  return original;
}
export function registeredTranslation(source,language){return L(source,language)!==source||language==='Japanese';}

export function initializeLocale(app){
  const texts=new WeakMap(),attributes=new WeakMap();let current='';
  const skipped=el=>!el||el.closest('svg,script,style,textarea,input,[data-locale-ignore],[data-screen="language"],[data-screen="welcome"]');
  function text(node){if(skipped(node.parentElement))return;const prior=texts.get(node),source=prior&&node.data===prior.output?prior.source:node.data;const output=L(source,current);texts.set(node,{source,output});if(node.data!==output)node.data=output;}
  function attrs(el){
    if(el.closest('svg,script,style,[data-screen="language"],[data-screen="welcome"]'))return;
    const records=attributes.get(el)||{};
    for(const name of ['aria-label','placeholder','title','alt','data-shelf-label'])if(el.hasAttribute(name)){const value=el.getAttribute(name),prior=records[name],source=prior&&value===prior.output?prior.source:value,output=L(source,current);records[name]={source,output};if(value!==output)el.setAttribute(name,output);}
    attributes.set(el,records);if(el.hasAttribute('lang')&&el.lang!=='en')el.lang=localeCodes[current]||'ja';
  }
  function scan(root){if(root.nodeType===3){text(root);return;}if(root.nodeType!==1||root.closest('svg,script,style'))return;attrs(root);for(const child of root.childNodes)scan(child);}
  function setLanguage(){const language=app.dataset.learningLanguage||'Japanese';if(current===language)return;current=language;app.lang=localeCodes[current]||'ja';app.style.setProperty('--locale-menu',JSON.stringify(L('メニュー',current)));app.style.setProperty('--locale-cashier',JSON.stringify(L('お会計',current)));scan(app);}
  setLanguage();
  new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'&&r.target===app&&r.attributeName==='data-learning-language')){setLanguage();return;}for(const record of records){if(record.type==='characterData')text(record.target);else if(record.type==='childList')record.addedNodes.forEach(scan);else attrs(record.target);}}).observe(app,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-learning-language','aria-label','placeholder','title','alt','data-shelf-label']});
}
