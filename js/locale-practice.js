import {restaurantFor} from './restaurant-regions.js?v=neighbors-88';
import {L} from './locale-core.js?v=neighbors-88';
import {dialoguePracticeData} from './dialogue-practice-data.js?v=20261203-8';
const chineseParts={
  'はい、お願いします。':['好的','，麻烦您。'],
  '東京のガイドを探しています。':['我想找','北京的','旅行指南。'],
  '食後に飲めばいいですか？':['请问','这个药','该怎么用？'],
  '試着してもいいですか？':['我可以','试穿','吗？'],
  '荷物を預かっていただけますか？':['可以','帮我寄存','行李吗？']
};
export function localizedPractice(venue,language){
  const source=dialoguePracticeData[venue];if(!source||language==='Japanese')return source;
  const config=JSON.parse(JSON.stringify(source));
  const convert=value=>{if(Array.isArray(value))return value.map(convert);if(value&&typeof value==='object'){for(const key of Object.keys(value))value[key]=typeof value[key]==='string'&&['ja','name','answer','meaning'].includes(key)?L(value[key],language):convert(value[key]);}return value;};
  convert(config);
  if(venue==='restaurant'){
    const {items}=restaurantFor(language);
    config.branch.options[0].en=items[0].en+", please.";
    config.steps[0].staff.en="I recommend the "+items[1].en.toLowerCase()+".";
  }
  config.steps.forEach((step,i)=>{
    if(step.type==='build'){
      const words=step.answer.split(/\s+/),parts=[];
      if(language==='Chinese')parts.push(...(chineseParts[source.steps[i].answer]||[...step.answer]));
      else for(let at=0;at<words.length;at+=2)parts.push(words.slice(at,at+2).join(' '));
      step.tokens=parts.reverse();
    }
    if(step.type==='input'){step.accepted=[step.answer,...(source.steps[i].accepted||[]).map(x=>L(x,language)).filter(x=>!/[ぁ-んァ-ヶ]/.test(x))];}
  });
  return config;
}

