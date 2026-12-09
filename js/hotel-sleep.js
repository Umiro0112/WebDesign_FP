export const SLEEP_DURATION=11000;
export function sleepOpacity(ms){return ms<7000?Math.max(0,ms/7000):ms<8000?1:Math.max(0,1-(ms-8000)/3000);}
export const sleepCopy={
  Japanese:{rest:'休む',morning:'おはようございます。新しい一日の始まりです。',nap:'少しすっきりしました。2時間のお昼寝でした。',third:'今日のお昼寝はこれでおしまい。ベッドもいいけれど、おなかにもごはんを！',limit:'今日はもう3回寝ましたよ。夢の中のごはんでは、おなかはふくれません！'},
  Chinese:{rest:'休息',morning:'早上好，新的一天开始啦。',nap:'精神好些了，这一觉睡了两个小时。',third:'今天已经睡三次啦！别再和枕头约会了，肚子还等着吃饭呢。',limit:'今天的三次睡眠额度用完啦。梦里的大餐可填不饱肚子，去吃点东西吧！'},
  Spanish:{rest:'Descansar',morning:'¡Buenos días! Empieza un nuevo día.',nap:'Te sientes mejor después de una siesta de dos horas.',third:'¡Ya has dormido tres veces hoy! Tu almohada puede esperar; tu estómago quiere comer.',limit:'Ya has dormido tres veces hoy. ¡La comida de los sueños no llena el estómago!'},
  French:{rest:'Se reposer',morning:'Bonjour ! Une nouvelle journée commence.',nap:'Deux heures de sieste, ça fait du bien.',third:'Trois siestes aujourd’hui ! L’oreiller peut attendre, votre estomac réclame un repas.',limit:'Vous avez déjà dormi trois fois aujourd’hui. Un festin en rêve ne remplit pas l’estomac !'},
  German:{rest:'Ausruhen',morning:'Guten Morgen! Ein neuer Tag beginnt.',nap:'Nach zwei Stunden Schlaf fühlst du dich erholter.',third:'Heute schon dreimal geschlafen! Dein Kissen kann warten, dein Magen möchte etwas essen.',limit:'Heute hast du schon dreimal geschlafen. Traumessen macht deinen Magen nicht satt!'}
};
