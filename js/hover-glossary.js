import {bookTitleGlosses} from './book-glosses.js?v=neighbors-88';
import {marketFor} from './market-regions.js?v=neighbors-88';
import {restaurantFor} from './restaurant-regions.js?v=neighbors-88';
import {vocabulary} from './hover-vocabulary.js?v=context-51';
import {L} from './locale-core.js?v=neighbors-88';
import {reviewedAt,reviewedMeaning,clauseAt} from './hover-context.js?v=context-51';
const languages=['Japanese','Spanish','French','German','Chinese'];
export const languageCode={Japanese:'ja',Spanish:'es',French:'fr',German:'de',Chinese:'zh-CN'};
export const glossaries=Object.fromEntries(languages.map(l=>[l,new Map()]));
const compounds=Object.fromEntries(languages.map(l=>[l,new Set()]));
const englishWords=new Set();
const key=s=>s.normalize('NFKC').toLocaleLowerCase().trim();
export function addGloss(source,english,language){if(source?.trim()&&english?.trim()&&!glossaries[language].has(key(source)))glossaries[language].set(key(source),english);}
for(const row of vocabulary.trim().split('\n')){const [en,...labels]=row.split('|');for(const word of en.toLowerCase().match(/[a-z]+/g)||[])englishWords.add(word);labels.forEach((label,i)=>{if(label?.trim()){addGloss(label,en,languages[i]);compounds[languages[i]].add(key(label));}});}
for(const language of languages.filter(l=>l!=='Japanese'))for(const item of restaurantFor(language).items){glossaries[language].set(key(item.ja),item.en);compounds[language].add(key(item.ja));}
for(const language of languages.filter(l=>l!=='Japanese'))for(const item of marketFor(language).products){glossaries[language].set(key(item.ja),item.en);compounds[language].add(key(item.ja));}
for(const language of languages)for(const [title,english] of bookTitleGlosses(language)){glossaries[language].set(key(title),english);compounds[language].add(key(title));}
export function addPhrases(pairs){for(const [ja,en] of Object.entries(pairs)){for(const word of en.toLowerCase().match(/[a-z]+/g)||[])englishWords.add(word);for(const language of languages)if(!localGloss(L(ja,language),language))addGloss(L(ja,language),en,language);}}
export function isEnglish(text,language){return !localGloss(text,language)&&englishWords.has(key(text));}
export function localGloss(text,language,context=''){return reviewedMeaning(text,language,context)||glossaries[language]?.get(key(text));}
export function wordAt(text,offset,language){
  const segmenter=new Intl.Segmenter(languageCode[language],{granularity:'word'});
  const segments=[...segmenter.segment(text)];
  const segment=segments.find(x=>offset>=x.index&&offset<x.index+x.segment.length&&x.isWordLike);
  if(!segment)return null;
  // Prefer authored compounds such as ご注文 or té verde over partial fragments.
  let best={text:segment.segment,start:segment.index,end:segment.index+segment.segment.length};
  for(const token of compounds[language]||[]){
    if(token.length<=best.text.length||token.length>36)continue;
    const normalized=text.normalize('NFKC').toLocaleLowerCase();let at=normalized.indexOf(token);
    while(at!==-1){const end=at+token.length;
      if(offset>=at&&offset<end&&segments.some(s=>s.index===at)&&segments.some(s=>s.index+s.segment.length===end))best={text:text.slice(at,end),start:at,end};
      at=normalized.indexOf(token,at+1);
    }
  }
  if(language==='Japanese')for(const run of text.matchAll(/[ァ-ヶー]+(?:・[ァ-ヶー]+)*/g))if(offset>=run.index&&offset<run.index+run[0].length&&run[0].length>best.text.length)best={text:run[0],start:run.index,end:run.index+run[0].length};
  const reviewed=reviewedAt(text,offset,language);
  if(reviewed&&reviewed.text.length>=best.text.length)best=reviewed;
  best.meaning=best.meaning||localGloss(best.text,language,clauseAt(text,offset).text);
  if(!best.meaning&&!isEnglish(best.text,language)){
    // An unreviewed fragment is not safe to translate in isolation. Translate
    // its complete sentence as an explicitly labelled fallback instead.
    const sentence=[...new Intl.Segmenter(languageCode[language],{granularity:'sentence'}).segment(text)].find(s=>offset>=s.index&&offset<s.index+s.segment.length);
    if(sentence&&sentence.segment.trim().length>best.text.length){const lead=sentence.segment.length-sentence.segment.trimStart().length;best={text:sentence.segment.trim(),start:sentence.index+lead,end:sentence.index+sentence.segment.trimEnd().length,phraseFallback:true};best.meaning=localGloss(best.text,language,text);}
    if(language==='Japanese'&&/^[ぁ-んァ-ヶー]$/.test(best.text))best.meaning=best.text==='し'?'Verb stem of する (to do); part of the surrounding expression.':'Part of a Japanese word or expression; no standalone English meaning.';
  }
  return best;
}
