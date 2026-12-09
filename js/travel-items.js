export const travelItems=[
  {id:'passport',ja:'パスポート',en:'Passport',icon:'🛂',type:'document',protected:true,price:0},
  {id:'travel-water',ja:'飲料水',en:'Drinking Water',icon:'💧',type:'drink',price:0},
  {id:'energy-bar',ja:'エナジーバー',en:'Energy Bar',icon:'🍫',type:'food',price:0},
  {id:'hotel-room-key',ja:'502号室のカードキー',en:'Room 502 Key Card',icon:'▰',type:'key',protected:true,price:0}
];
export const starterItemIds=['passport','travel-water','energy-bar'];
export const travelItemNames={
  passport:['Pasaporte','Passeport','Reisepass','护照'],
  'travel-water':['Agua','Eau','Trinkwasser','饮用水'],
  'energy-bar':['Barrita energética','Barre énergétique','Energieriegel','能量棒'],
  'hotel-room-key':['Tarjeta de la habitación 502','Carte de la chambre 502','Schlüsselkarte für Zimmer 502','502号房卡']
};
const languages=['Japanese','Spanish','French','German','Chinese'];
const rows=String.raw`
close|閉じる|Cerrar|Fermer|Schließen|关闭
elevator|エレベーターに乗る|Subir a la habitación|Prendre l’ascenseur|Aufzug nehmen|乘坐电梯
passportAsk|パスポートを拝見できますか？|¿Me deja su pasaporte, por favor?|Puis-je voir votre passeport, s’il vous plaît ?|Darf ich bitte Ihren Reisepass sehen?|麻烦出示一下您的护照。
showPassport|はい、こちらです。|Sí, aquí lo tiene.|Oui, le voici.|Ja, hier ist er.|好的，给您。
passportChecked|確認できました。パスポートをお返しします。|Gracias. Ya está comprobado; aquí tiene su pasaporte.|Merci, j’ai vérifié. Je vous rends votre passeport.|Danke, ich habe alles geprüft. Hier ist Ihr Reisepass zurück.|核对好了，护照还给您，请收好。
next|ありがとうございます。|Gracias.|Merci.|Vielen Dank.|谢谢。
passportSpace|パスポートを出すために、バッグに空きを作ってください。|Deje un hueco en la mochila para sacar el pasaporte.|Libérez une place dans votre sac pour sortir le passeport.|Schaffen Sie bitte Platz im Rucksack für Ihren Reisepass.|请先在背包里腾出一个空位，取出护照。
keySpace|カードキーを入れるために、バッグを1枠空けてください。|Deje un hueco en la mochila para la tarjeta de la habitación.|Libérez une place dans votre sac pour la carte de chambre.|Schaffen Sie bitte einen Platz für die Zimmerkarte.|请先在背包里腾出一个空位，再领取房卡。
openBag|バッグを開く|Abrir mochila|Ouvrir le sac|Rucksack öffnen|打开背包
retry|お待たせしました。|Ya está.|Voilà.|Jetzt ist Platz.|已经腾好位置了。
keyGiven|こちらがカードキーです。お部屋は502号室です。|Aquí tiene la tarjeta. Su habitación es la 502.|Voici votre carte. Votre chambre est la 502.|Hier ist Ihre Schlüsselkarte für Zimmer 502.|这是您的房卡，房间是502号。
keyStored|カードキーをバッグに入れました。|Tarjeta guardada en la mochila.|Carte rangée dans le sac.|Zimmerkarte im Rucksack verstaut.|房卡已放入背包。
passportInfo|旅行用の身分証明書です。ホテルで提示できます。|Documento de viaje. Puede presentarlo en el hotel.|Document de voyage à présenter à la réception.|Reisedokument zum Vorzeigen im Hotel.|旅行证件，可在酒店前台出示。
keyInfo|ホテルのエレベーターから502号室へ行けます。|Permite subir a la habitación 502 en el ascensor.|Permet d’accéder à la chambre 502 par l’ascenseur.|Damit können Sie mit dem Aufzug zu Zimmer 502 fahren.|持房卡可乘酒店电梯前往502号房。
passport|パスポート|Pasaporte|Passeport|Reisepass|护照
key|カードキー|Tarjeta de habitación|Carte de chambre|Zimmerkarte|房卡
checkout|チェックアウトをお願いします。|Quisiera hacer la salida.|Je voudrais régler mon départ.|Ich möchte auschecken.|我想办理退房。
`;
const copy=new Map(rows.trim().split('\n').map(row=>{const [key,...values]=row.split('|');return[key,values];}));
export const travelText=(language,key)=>copy.get(key)?.[Math.max(0,languages.indexOf(language))]||key;
export const phaseColors={morning:'rgba(0, 0, 0, 0)',day:'rgba(0, 0, 0, 0)',dusk:'rgba(229, 132, 62, 0.17)',night:'rgba(25, 42, 91, 0.3)'};
export function travelDocumentArt(kind,language){return kind==='passport'?`<div class="travel-passport" aria-hidden="true"><span>${travelText(language,'passport')}</span><i class="passport-globe"></i><b>▱</b></div>`:`<div class="travel-room-card" aria-hidden="true"><span>${travelText(language,'key')}</span><i></i><strong>502</strong></div>`;}
