// Simplified regional ticket-machine patterns; all fares use the game's coins.
// References: jreast.co.jp/mv-guide/; renfe.com/es/es/viajar/informacion-util/donde-comprar;
// garesetconnexions.sncf/fr/gares-services/orange/services-commerces/borne-libre-service;
// bahn.de/service/informationen-buchung/verkaufsstellen/automat; mtr.bj.cn/page/instructions.html
const languages=['Japanese','Spanish','French','German','Chinese'];
const rows=String.raw`
title|きっぷを買う|Comprar billetes|Acheter un billet|Fahrkarte kaufen|购买单程票
booth|ご案内|Información|Information|Information|服务中心
talk|駅員と話す|Hablar con el personal|Parler à un agent|Mit dem Personal sprechen|咨询工作人员
buy|きっぷを買う|Comprar billete|Acheter un billet|Fahrkarte kaufen|购票
destination|行き先を選んでください|Elige tu destino|Choisissez votre destination|Wählen Sie Ihr Ziel|请选择目的地
type|きっぷの種類|Tipo de billete|Type de billet|Fahrkartenart|车票类型
single|片道|Solo ida|Aller simple|Einfache Fahrt|单程
return|往復|Ida y vuelta|Aller-retour|Hin- und Rückfahrt|往返
passengers|枚数を選んでください|¿Cuántos viajeros?|Nombre de voyageurs|Anzahl der Reisenden|请选择购票张数
review|購入内容をご確認ください|Revisa tu selección|Vérifiez votre sélection|Bitte Auswahl prüfen|请核对购票信息
pay|お支払い方法を選んでください|Elige cómo pagar|Choisissez le paiement|Zahlungsart wählen|请选择支付方式
cash|現金|Efectivo|Espèces|Bargeld|现金
card|交通系ICカード|Tarjeta|Carte bancaire|Karte|银行卡
mobile|スマホ決済|Pago móvil|Paiement mobile|Mobiles Bezahlen|扫码支付
total|合計|Total|Total|Gesamt|合计
from|青葉駅から|Desde esta estación|Depuis cette gare|Ab diesem Bahnhof|本站出发
to|行き先|Destino|Destination|Ziel|目的地
count|枚数|Viajeros|Voyageurs|Reisende|张数
confirm|購入へ進む|Continuar con la compra|Continuer l’achat|Weiter zum Kauf|确认购票
back|戻る|Volver|Retour|Zurück|上一步
cancel|取り消し|Cancelar|Annuler|Abbrechen|取消
printing|発券中です…|Imprimiendo el billete…|Impression en cours…|Fahrkarte wird gedruckt…|正在出票…
take|きっぷをお取りください|Recoge tu billete|Prenez votre billet|Bitte Fahrkarte entnehmen|请取走车票
takeAction|きっぷを取る|Recoger billete|Prendre le billet|Fahrkarte entnehmen|取票
receipt|乗車券|Billete|Billet|Fahrkarte|车票
collected|きっぷを受け取りました。改札へどうぞ。|Ya tienes el billete. Pasa al acceso al andén.|Vous avez votre billet. Rendez-vous à l’accès au quai.|Fahrkarte entnommen. Gehen Sie zum Bahnsteigzugang.|已取票，请前往检票口。
takeFirst|券売機の取り出し口から、きっぷをお取りください。|Recoge primero el billete en la máquina.|Prenez d’abord votre billet à la borne.|Entnehmen Sie bitte zuerst die Fahrkarte am Automaten.|请先到售票机取走已购买的车票。
help|何かお困りですか？|¿En qué te puedo ayudar?|Bonjour, comment puis-je vous aider ?|Guten Tag, wie kann ich Ihnen helfen?|您好，需要什么帮助？
howBuy|きっぷの買い方を教えてください。|¿Cómo compro un billete?|Comment acheter un billet ?|Wie kaufe ich eine Fahrkarte?|请问怎么买票？
whichPlatform|どのホームに行けばいいですか？|¿A qué andén tengo que ir?|À quel quai dois-je aller ?|Zu welchem Gleis muss ich gehen?|请问去哪个站台？
howGate|改札の通り方を教えてください。|¿Cómo paso el control de acceso?|Comment passer le contrôle d’accès ?|Muss ich die Fahrkarte entwerten?|请问怎么过闸机？
buyHelp|右側の券売機で、行き先と枚数を選んでください。現金か交通系ICカードでお支払いできます。|En las máquinas de la derecha, elige destino y número de viajeros. Puedes pagar con tarjeta o en efectivo.|Sur les bornes à droite, choisissez la destination et le nombre de voyageurs, puis réglez par carte ou en espèces.|Wählen Sie am Automaten rechts das Ziel und die Anzahl der Reisenden. Sie können mit Karte oder bar bezahlen.|在右边的售票机选择目的地和张数，再选择现金、银行卡或扫码支付。
gateHelp|紙のきっぷを改札機に入れてください。出てきたきっぷは忘れずにお取りください。|Acerca el código del billete al lector y espera a que se abra el paso.|Présentez le code du billet au lecteur, puis attendez l’ouverture du passage.|Unsere Papierfahrkarte entwerten Sie vor dem Einstieg am gelben Entwerter. Bei anderen Tickets beachten Sie bitte die aufgedruckten Hinweise.|请把单程票靠近闸机的读卡区，待通道打开后通过。下车出站时回收车票。
askDestination|どちらまで行かれますか？|¿Adónde quieres ir?|Où souhaitez-vous aller ?|Wohin möchten Sie fahren?|您要去哪里？
platformAnswer|こちらのホームからご乗車ください。|Tu tren sale de este andén.|Votre train part de ce quai.|Ihr Zug fährt von diesem Gleis.|请到这个站台候车。
again|ほかにも聞きたいことがあります。|Tengo otra pregunta.|J’ai une autre question.|Ich habe noch eine Frage.|我还想问点别的。
thanks|ありがとうございます。|Gracias.|Merci.|Vielen Dank.|谢谢。
gate|改札|Acceso al andén|Accès au quai|Entwerter|检票口
enterGate|きっぷを入れてください。|Acerca el código del billete al lector.|Présentez le code de votre billet.|Bitte stecken Sie die Fahrkarte in den Entwerter.|请把车票靠近读卡区。
passGate|改札を通る|Pasar al andén|Accéder au quai|Fahrkarte entwerten|刷票进站
noTicket|きっぷをお持ちですか？券売機でお買い求めください。|Primero necesitas un billete. Puedes comprarlo en las máquinas.|Il vous faut un billet. Vous pouvez l’acheter à la borne.|Sie brauchen zuerst eine Fahrkarte. Die bekommen Sie am Automaten.|您还没有车票，请先到售票机购票。
loading|移動中…|Viajando…|Trajet en cours…|Unterwegs…|正在前往街区…
arrival|街の中央に到着しました。|Has llegado al centro del barrio.|Vous êtes arrivé au centre du quartier.|Sie sind wieder in der Mitte des Viertels.|已到达街区中央。
`;
const dictionary=new Map(rows.trim().split('\n').map(row=>{const [key,...values]=row.split('|');return[key,values];}));
export function stationText(language,key){return dictionary.get(key)?.[Math.max(0,languages.indexOf(language))]||key;}
export function stationPayments(language){return language==='Chinese'?['cash','card','mobile']:['cash','card'];}
const safe=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function renderTicketScreen({language,stage,destinations,destinationId,ticketType,passengers,total,paying}){
  const t=key=>stationText(language,key),item=destinations.find(d=>d.id===destinationId),types=[['one-way','single'],...(['Japanese','Chinese'].includes(language)?[]:[['round-trip','return']])];
  const steps=['destination','type','passengers','confirm','payment','complete'],at=steps.indexOf(stage);
  const summary=()=>`<dl class="kiosk-summary"><div><dt>${t('to')}</dt><dd>${safe(item.name)}</dd></div><div><dt>${t('type')}</dt><dd>${t(ticketType==='round-trip'?'return':'single')}</dd></div><div><dt>${t('count')}</dt><dd>${passengers}</dd></div><div class="kiosk-total"><dt>${t('total')}</dt><dd>◈${total}</dd></div></dl>`;
  let body='';
  if(stage==='destination')body=`<h2>${t('destination')}</h2><div class="kiosk-route-line" aria-hidden="true"><i></i><i></i><i></i></div><div class="kiosk-destinations">${destinations.map(d=>`<button data-station-destination="${d.id}"><span>${safe(d.name)}</span><b>◈${d.fare}</b></button>`).join('')}</div>`;
  if(stage==='type')body=`<h2>${t('type')}</h2><div class="kiosk-choices">${types.map(([id,key])=>`<button data-station-ticket-type="${id}">${t(key)}</button>`).join('')}</div>`;
  if(stage==='passengers')body=`<h2>${t('passengers')}</h2><div class="kiosk-choices">${[1,2,3].map(n=>`<button data-station-passengers="${n}"><span class="kiosk-person" aria-hidden="true">${'●'.repeat(n)}</span><b>${n}</b></button>`).join('')}</div>`;
  if(stage==='confirm')body=`<h2>${t('review')}</h2>${summary()}<button class="kiosk-primary" data-station-confirm>${t('confirm')}</button>`;
  if(stage==='payment')body=`<h2>${t('pay')}</h2>${summary()}<div class="kiosk-choices">${stationPayments(language).map(id=>`<button data-station-payment="${id}" ${paying?'disabled':''}><i class="kiosk-pay-${id}" aria-hidden="true"></i>${t(id)}</button>`).join('')}</div>${paying?`<p role="status" class="kiosk-printing">${t('printing')}</p>`:''}`;
  if(stage==='complete')body=`<h2>${t('take')}</h2><div class="kiosk-ticket-slot"><article class="kiosk-paper-ticket"><p>${t('receipt')}</p><strong>${safe(item.name)}</strong><div>${t(ticketType==='round-trip'?'return':'single')} × ${passengers}</div><b>◈${total}</b><i aria-hidden="true"></i></article></div><button class="kiosk-primary" data-station-ticket-done>${t('takeAction')}</button>`;
  return `<section class="ticket-kiosk theme-${language.toLowerCase()}" data-ticket-screen><header><span class="kiosk-rail-icon" aria-hidden="true">▥</span><h1>${t('title')}</h1><span>${t('from')}</span></header><div class="kiosk-workspace"><aside class="kiosk-progress" aria-hidden="true">${steps.map((s,i)=>`<i class="${i<=at?'is-current':''}">${i+1}</i>`).join('')}</aside><div class="kiosk-screen">${body}</div></div><footer>${at>0&&stage!=='complete'?`<button data-station-back ${paying?'disabled':''}>← ${t('back')}</button>`:'<span></span>'}${stage!=='complete'?`<button data-station-cancel ${paying?'disabled':''}>${t('cancel')} ×</button>`:'<span></span>'}</footer></section>`;
}
