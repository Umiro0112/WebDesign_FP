const copy={
  Japanese:{title:'旅のメモ',night:'夜になりました。ホテルに戻って眠りましょう。',food:['おなかがぺこぺこです。今すぐ食事をしましょう。','おなかが空いてきました。そろそろ食事にしましょう。','少しおなかが空いています。食事や軽食を探しましょう。'],mood:['気分がかなり落ちています。好きなことをしてひと休みしましょう。','少し疲れてきました。読書やカラオケで気分転換しましょう。','気分が下がってきました。楽しい寄り道はいかがですか？']},
  Chinese:{title:'旅途任务',night:'天黑了，该回酒店睡觉了。',food:['肚子快空了，赶紧吃顿饭吧。','有点饿了，该找地方吃饭了。','肚子开始提醒你了，找点饭或零食吧。'],mood:['心情快没电了，做点喜欢的事、休息一下吧。','有些疲惫了，读书或唱歌换换心情吧。','心情有点低，去感兴趣的地方逛逛吧。']},
  Spanish:{title:'Notas de viaje',night:'Ya es de noche. Vuelve al hotel a dormir.',food:['¡Necesitas comer ahora!','Tienes hambre. Busca un lugar para comer.','Empiezas a tener hambre. Busca comida o un tentempié.'],mood:['Tu ánimo necesita atención. Haz algo que te guste y descansa.','Te vendría bien leer o cantar un rato.','Tu ánimo está bajando. Visita algún lugar que te guste.']},
  French:{title:'Carnet de voyage',night:'Il fait nuit. Retournez dormir à l’hôtel.',food:['Il faut manger tout de suite !','Vous avez faim. Trouvez un endroit où manger.','Un petit creux ? Cherchez un repas ou un en-cas.'],mood:['Le moral est au plus bas. Faites une pause avec une activité que vous aimez.','Un peu de lecture ou de karaoké vous ferait du bien.','Le moral baisse. Faites un détour qui vous plaît.']},
  German:{title:'Reisenotizen',night:'Es ist Nacht. Geh zum Schlafen zurück ins Hotel.',food:['Iss bitte jetzt etwas!','Du hast Hunger. Such dir etwas zu essen.','Langsam kommt Hunger auf. Zeit für Essen oder einen Snack.'],mood:['Deine Stimmung braucht dringend eine Pause. Mach etwas, das dir gefällt.','Lesen oder Karaoke könnten dir guttun.','Deine Stimmung sinkt. Schau an einem Lieblingsort vorbei.']}
};
export function taskReminders(state,phase,language){
  const text=copy[language]||copy.Japanese;
  const tasks=[];
  if(state.journey.active&&['running','endless'].includes(state.journey.status)){
    if(phase==='night')tasks.push({kind:'night',text:text.night});
    for(const [stat,kind] of [['fullness','food'],['mood','mood']])if(state[stat]<=30)tasks.push({kind,text:text[kind][state[stat]<=10?0:state[stat]<=20?1:2]});
  }
  return {title:text.title,tasks};
}
