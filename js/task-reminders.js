const copy={
  Japanese:{title:'旅のメモ',night:'夜になりました。ホテルに戻って眠りましょう。',food:['おなかがぺこぺこです。今すぐ食事をしましょう。','おなかが空いてきました。そろそろ食事にしましょう。','少しおなかが空いています。食事や軽食を探しましょう。'],mood:['気分がかなり落ちています。好きなことをしてひと休みしましょう。','少し疲れてきました。読書やカラオケで気分転換しましょう。','気分が下がってきました。楽しい寄り道はいかがですか？']},
  Chinese:{title:'旅途任务',night:'天黑了，该回酒店睡觉了。',food:['肚子快空了，赶紧吃顿饭吧。','有点饿了，该找地方吃饭了。','肚子开始提醒你了，找点饭或零食吧。'],mood:['心情快没电了，做点喜欢的事、休息一下吧。','有些疲惫了，读书或唱歌换换心情吧。','心情有点低，去感兴趣的地方逛逛吧。']},
  Spanish:{title:'Notas de viaje',night:'Ya es de noche. Vuelve al hotel a dormir.',food:['¡Necesitas comer ahora!','Tienes hambre. Busca un lugar para comer.','Empiezas a tener hambre. Busca comida o un tentempié.'],mood:['Tu ánimo necesita atención. Haz algo que te guste y descansa.','Te vendría bien leer o cantar un rato.','Tu ánimo está bajando. Visita algún lugar que te guste.']},
  French:{title:'Carnet de voyage',night:'Il fait nuit. Retournez dormir à l’hôtel.',food:['Il faut manger tout de suite !','Vous avez faim. Trouvez un endroit où manger.','Un petit creux ? Cherchez un repas ou un en-cas.'],mood:['Le moral est au plus bas. Faites une pause avec une activité que vous aimez.','Un peu de lecture ou de karaoké vous ferait du bien.','Le moral baisse. Faites un détour qui vous plaît.']},
  German:{title:'Reisenotizen',night:'Es ist Nacht. Geh zum Schlafen zurück ins Hotel.',food:['Iss bitte jetzt etwas!','Du hast Hunger. Such dir etwas zu essen.','Langsam kommt Hunger auf. Zeit für Essen oder einen Snack.'],mood:['Deine Stimmung braucht dringend eine Pause. Mach etwas, das dir gefällt.','Lesen oder Karaoke könnten dir guttun.','Deine Stimmung sinkt. Schau an einem Lieblingsort vorbei.']}
};
const travelTasks={
 Japanese:{hotel:'まずはホテルでチェックインしましょう。',lunch:'お昼です。まだ食べていなければ、食事や軽食をどうぞ。',dinner:'夕食の時間です。食事か軽食をとりましょう。'},
 Chinese:{hotel:'第一天，建议先去酒店办理入住。',lunch:'到午饭时间了，去吃顿饭，或买点零食吃吧。',dinner:'到晚饭时间了，去吃顿饭，或买点零食吃吧。'},
 Spanish:{hotel:'Primer día: pasa por el hotel para hacer el registro.',lunch:'Es hora de comer. Busca un restaurante o toma un tentempié.',dinner:'Es hora de cenar. Come algo o compra un tentempié.'},
 French:{hotel:'Premier jour : pensez à vous enregistrer à l’hôtel.',lunch:'C’est l’heure du déjeuner. Prenez un repas ou un en-cas.',dinner:'C’est l’heure du dîner. Prenez un repas ou un en-cas.'},
 German:{hotel:'Erster Tag: Check im Hotel ein.',lunch:'Zeit fürs Mittagessen. Iss etwas oder hol dir einen Snack.',dinner:'Zeit fürs Abendessen. Iss etwas oder hol dir einen Snack.'}
};
export function taskReminders(state,phase,language){
  const text=copy[language]||copy.Japanese;
  const tasks=[];
  if(state.journey.active&&['running','endless'].includes(state.journey.status)){
    const elapsed=Number.isFinite(state.journey.elapsed)?state.journey.elapsed:null;
    const extra=travelTasks[language]||travelTasks.Japanese;
    if(elapsed!==null&&elapsed<360&&!Object.hasOwn(state.rewards||{},'hotel:checkin'))tasks.push({kind:'hotel',text:extra.hotel});
    if(phase==='night')tasks.push({kind:'night',text:text.night});
    for(const [stat,kind] of [['fullness','food'],['mood','mood']])if(state[stat]<=30)tasks.push({kind,text:text[kind][state[stat]<=10?0:state[stat]<=20?1:2]});
    if(elapsed!==null&&!tasks.some(t=>t.kind==='food')){
      const absoluteHour=8+elapsed/360*24,hour=absoluteHour%24,meal=hour>=12&&hour<16?'lunch':hour>=18&&hour<23?'dinner':null;
      const foodHour=Number.isFinite(state.journey.lastFoodAt)?8+state.journey.lastFoodAt/360*24:-Infinity;
      if(meal&&foodHour<absoluteHour-hour+(meal==='lunch'?10:16))tasks.push({kind:'food',text:extra[meal]});
    }
  }
  return {title:text.title,tasks};
}
