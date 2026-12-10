import {activeLanguage,L,normalizeReply} from './locale-core.js?v=neighbors-88';
import {playerState} from './player-state.js?v=comfort-76';
// Authored service conversations: directions match the single-floor game map.
const rows=String.raw`
welcome|¿Qué estás buscando?|Que recherchez-vous ?|Was suchen Sie?|您好，想找什么？
fashion|Busco ropa.|Je cherche des vêtements.|Ich suche Kleidung.|我想买衣服。
gifts|Busco un regalo.|Je cherche un cadeau.|Ich suche ein Geschenk.|我想买礼物。
lifestyle|Busco artículos para casa.|Je cherche des articles pour la maison.|Ich suche Haushaltswaren.|我想买一些生活用品。
west|La tienda de ropa está a la izquierda, al oeste.|Les vêtements sont à gauche, côté ouest.|Das Bekleidungsgeschäft ist links, auf der Westseite.|服装店在左手边，也就是西侧。
front|Los regalos están justo enfrente.|Les cadeaux sont juste en face.|Die Geschenke finden Sie geradeaus.|礼品店就在正前方。
east|Los artículos para casa están a la derecha, al este.|Les articles pour la maison sont à droite, côté est.|Die Haushaltswaren finden Sie rechts, auf der Ostseite.|生活用品店在右手边，也就是东侧。
askFit|Quería preguntar por los probadores.|Je voudrais poser une question sur les cabines.|Ich hätte eine Frage zur Anprobe.|我想问一下试衣的事。
question|¿Algo más?|Une autre question ?|Haben Sie noch eine Frage?|还有什么想问的吗？
fitAnswer|¿Puedo probarme esto?|Est-ce que je peux essayer ceci ?|Kann ich das anprobieren?|我可以试穿这件衣服吗？
fitReply|Claro. Elige la prenda y pregunta al personal por los probadores.|Bien sûr. Choisissez un vêtement et demandez au personnel où sont les cabines.|Natürlich. Suchen Sie ein Kleidungsstück aus und fragen Sie das Verkaufspersonal nach der Umkleide.|当然可以。选好衣服后，请先向店员询问试衣间的位置，试穿时注意别把妆蹭到衣服上。
services|Quería consultar el envoltorio y la devolución del IVA.|Je voudrais me renseigner sur l’emballage cadeau et la détaxe.|Ich habe Fragen zur Geschenkverpackung und zur Mehrwertsteuererstattung.|我想问一下礼品包装和退税。
serviceQuestion|¿Es para regalo? ¿Necesitas información sobre el IVA?|Est-ce un cadeau ? Souhaitez-vous des renseignements sur la détaxe ?|Ist es ein Geschenk? Möchten Sie Informationen zur Mehrwertsteuererstattung?|是要送人的礼物吗？需要包装或者咨询离境退税吗？
wrap|Sí, me lo envuelves para regalo, por favor.|Oui, un emballage cadeau, s’il vous plaît.|Bitte als Geschenk verpacken.|麻烦帮我包装一下。
tax|Quisiera información sobre la devolución del IVA.|Je voudrais des renseignements sur la détaxe.|Ich möchte mich zur Mehrwertsteuererstattung informieren.|我想了解一下离境退税。
neither|No, gracias.|Non, merci.|Nein, danke.|不用了，谢谢。
which|¿Qué artículo quieres que envuelva?|Quel article souhaitez-vous faire emballer ?|Welchen Artikel sollen wir verpacken?|您想包装哪一件？
wrapped|Ya está envuelto. ¿Quieres preguntar por el IVA?|C’est emballé. Souhaitez-vous parler de la détaxe ?|Es ist verpackt. Haben Sie noch Fragen zur Mehrwertsteuererstattung?|已经包装好了，还需要了解退税吗？
eligibility|¿Tu residencia habitual está fuera de la Unión Europea?|Votre résidence habituelle est-elle en dehors de l’Union européenne ?|Liegt Ihr gewöhnlicher Wohnsitz außerhalb der Europäischen Union?|您是来内地短期旅行的境外旅客吗？
visitor|Sí, vivo fuera de la UE y estoy de visita.|Oui, j’habite hors de l’UE et je suis en visite.|Ja, ich wohne außerhalb der EU und bin zu Besuch.|是的，我是境外旅客，来这里旅游。
resident|No, vivo en la UE.|Non, j’habite dans l’UE.|Nein, ich wohne in der EU.|不是，我长期住在内地。
notEligible|Este trámite está pensado para visitantes con residencia fuera de la UE. La tienda comprueba los requisitos antes de emitir el documento.|Cette démarche concerne les visiteurs résidant hors de l’UE. Le magasin vérifie les conditions avant d’établir le document.|Dieses Verfahren ist für Besucher mit Wohnsitz außerhalb der EU gedacht. Das Geschäft prüft die Voraussetzungen.|这项手续面向符合条件的境外旅客，商店会先核对资格。您这次不适用这一流程。
passport|¿Tienes el pasaporte y el recibo de compra?|Avez-vous votre passeport et le ticket de caisse ?|Haben Sie Ihren Reisepass und den Kassenbon dabei?|您带了有效旅行证件和购物发票吗？
have|Sí, aquí están.|Oui, les voici.|Ja, hier sind sie.|带了，在这里。
missing|Los he dejado en el hotel.|Je les ai laissés à l’hôtel.|Ich habe sie im Hotel gelassen.|我把证件留在酒店了。
bring|Vuelve con el pasaporte, el recibo y los artículos para que la tienda pueda comprobarlos.|Revenez avec votre passeport, le ticket et les articles pour que le magasin puisse les vérifier.|Kommen Sie bitte mit Reisepass, Kassenbon und Waren zurück, damit das Geschäft sie prüfen kann.|请带上证件、购物发票和商品，再由退税商店核对并办理。
request|¿Qué necesitas que preparemos?|Quel document souhaitez-vous demander ?|Was sollen wir für Sie vorbereiten?|您想办理什么手续？
refundAnswer|Quisiera el formulario para la devolución del IVA.|Je voudrais un bordereau de détaxe, s’il vous plaît.|Ich möchte einen Ausfuhrbeleg für die Mehrwertsteuererstattung.|麻烦帮我开具离境退税申请单。
customs|¿Cuándo presentarías los artículos en la aduana?|Quand présenteriez-vous les articles à la douane ?|Wann würden Sie die Waren beim Zoll vorzeigen?|您打算什么时候向海关出示商品？
correct|Al salir de la UE, antes de facturar la maleta que los contiene.|En quittant l’UE, avant d’enregistrer le bagage qui les contient.|Bei der Ausreise aus der EU, bevor ich den Koffer mit den Waren aufgebe.|离境时，在托运装有这些商品的行李之前。
wrong1|Después de facturar, sin llevar los artículos.|Après avoir enregistré les bagages, sans les articles.|Nach der Gepäckaufgabe, ohne die Waren.|先把商品托运，再空手去海关。
wrong2|Aquí mismo, sin ningún documento.|Ici, sans aucun document.|Hier, ohne Unterlagen.|就在这里，不需要任何材料。
retry|Hay que poder enseñar los artículos. Inténtalo otra vez.|Il faut pouvoir présenter les articles. Essayez encore.|Die Waren müssen vorgezeigt werden können. Versuchen Sie es noch einmal.|需要能当场出示商品，请再想一想。
finish|Exacto. La tienda tramita el documento electrónico DIVA. Al salir de la UE, lleva los artículos y los documentos para la validación aduanera; después sigue las instrucciones del comercio o del operador de devolución.|Exactement. Demandez le bordereau au magasin. En quittant l’UE, faites valider les documents à la douane, avec PABLO lorsque cela s’applique, puis suivez les instructions du magasin ou de l’opérateur.|Genau. Das Geschäft stellt die Unterlagen aus. Bei der Ausreise aus der EU lassen Sie die Ausfuhr mit Waren und Unterlagen vom Zoll bestätigen. Danach folgen Sie dem Erstattungsverfahren des Geschäfts oder Anbieters.|对。先向符合条件的退税商店索取申请单和发票，离境时带上商品和证件接受海关验核，再按要求到退税代理机构办理。
thanks|Gracias.|Merci.|Vielen Dank.|谢谢。
send|Decirlo|Répondre|Antworten|回答
again|Perdona, ¿puedes repetirlo?|Pardon, pouvez-vous reformuler ?|Entschuldigung, könnten Sie das noch einmal sagen?|不好意思，请再说一遍。
done|En esta conversación practicamos el trámite; no se realiza ningún reembolso.|Cette conversation sert à pratiquer la démarche ; aucun remboursement n’est effectué.|Hier üben wir nur das Gespräch; es erfolgt keine Erstattung.|这里仅练习办理手续的对话，不会实际退税。
`;
const dict=new Map(rows.trim().split('\n').map(row=>{const [key,...values]=row.split('|');return [key,values];}));
export function conciergeText(key,language){const i=['Spanish','French','German','Chinese'].indexOf(language);return dict.get(key)?.[i]||'';}
export function conciergeSentence(kind,language){
  const answer=conciergeText(kind==='fit'?'fitAnswer':'refundAnswer',language);
  const words=language==='Chinese'?(kind==='fit'?['我可以','试穿','这件衣服吗？']:['麻烦帮我','开具','离境退税申请单。']):answer.split(' ');
  const parts=[];if(language==='Chinese')parts.push(...words);else for(let n=0;n<words.length;n+=2)parts.push(words.slice(n,n+2).join(' '));
  return {answer,parts:parts.reverse()};
}
export function initializeLocalizedConcierge({overlay,content,getPurchases}){
  let state='welcome',tokens=[],feedback='';
  const t=key=>conciergeText(key,activeLanguage());
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(id,key)=>`<button type="button" class="secondary-button" data-local-concierge="${id}">${escape(t(key))}</button>`;
  const line=key=>`<h2 class="dialogue-primary">${t(key)}</h2>`;
  const close=()=>button('close','thanks');
  function build(kind){const {parts}=conciergeSentence(kind,activeLanguage());return `<div class="practice-built-line">${tokens.map(i=>`<button data-local-remove="${i}">${parts[i]}</button>`).join(' ')||'…'}</div><div class="practice-token-bank">${parts.map((p,i)=>tokens.includes(i)?'':`<button data-local-token="${i}">${p}</button>`).join('')}</div>${button('check','send')}`;}
  function render(){let body='';
    if(state==='welcome')body=line('welcome')+['fashion','gifts','lifestyle',...(getPurchases().length?['services']:[])].map(k=>button(k,k)).join('');
    if(state==='fashion')body=line('west')+button('fit','askFit');
    if(state==='gifts'||state==='lifestyle')body=line(state==='gifts'?'front':'east')+close();
    if(state==='fit')body=line('question')+build('fit');
    if(state==='fitDone')body=line('fitReply')+close();
    if(state==='services')body=line('serviceQuestion')+button('wrap','wrap')+button('tax','tax')+button('close','neither');
    if(state==='wrap')body=line('which')+getPurchases().map((p,i)=>`<button class="secondary-button" data-local-concierge="receipt-${i}">${escape(L(p.name))}${p.wrapped?' ✓':''}</button>`).join('');
    if(state==='wrapped')body=line('wrapped')+button('tax','tax')+close();
    if(state==='tax')body=line('eligibility')+button('passport','visitor')+button('resident','resident');
    if(state==='resident')body=line('notEligible')+close();
    if(state==='passport')body=line('passport')+button('request','have')+button('missing','missing');
    if(state==='missing')body=line('bring')+close();
    if(state==='request')body=line('request')+build('refund');
    if(state==='customs')body=line('customs')+button('finish','correct')+button('wrong','wrong1')+button('wrong','wrong2');
    if(state==='finish')body=line('finish')+`<p>${t('done')}</p>`+close();
    content.innerHTML=`<section class="venue-dialogue mall-dialogue concierge-dialogue">${body}${feedback?`<p role="status">${feedback}</p>`:''}</section>`;
  }
  content.addEventListener('click',event=>{const token=event.target.closest('[data-local-token]'),remove=event.target.closest('[data-local-remove]'),action=event.target.closest('[data-local-concierge]');
    if(token){const i=Number(token.dataset.localToken);if(!tokens.includes(i))tokens.push(i);feedback='';render();return;}
    if(remove){tokens=tokens.filter(i=>i!==Number(remove.dataset.localRemove));render();return;}
    if(!action)return;const next=action.dataset.localConcierge;feedback='';
    if(next==='close'){if(state!=='welcome')playerState.reward(`mall:concierge:${state}`,state==='finish'?40:10);overlay.hidden=true;return;}
    if(next==='wrong'){feedback=t('retry');render();return;}
    if(next==='check'){const config=conciergeSentence(state==='fit'?'fit':'refund',activeLanguage());if(normalizeReply(tokens.map(i=>config.parts[i]).join(''))!==normalizeReply(config.answer)){feedback=t('again');render();return;}state=state==='fit'?'fitDone':'customs';}
    else if(next.startsWith('receipt-')){const p=getPurchases()[Number(next.slice(8))];if(!p)return;p.wrapped=true;state='wrapped';}
    else state=next;tokens=[];render();
  });
  return {open(){state='welcome';tokens=[];feedback='';overlay.hidden=false;render();}};
}
