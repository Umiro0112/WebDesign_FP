import {venueProducts} from './venue-data.js?v=pause-18';
import {L} from './locale-core.js?v=neighbors-88';
export const bookPlaces={Japanese:['Tokyo','Japanese'],Spanish:['Madrid','Spanish'],French:['Paris','French'],German:['Berlin','German'],Chinese:['Beijing','Chinese']};
export function bookEnglishTitle(book,language='Japanese'){
 const [city,tongue]=bookPlaces[language]||bookPlaces.Japanese;
 const titles={
  'mystery-novel':'Mystery Novel','short-stories':'Short Stories','graphic-novel':'Graphic Novel',
  'tokyo-guide':city+' Travel Guide','japanese-design':language==='Japanese'?'Japanese Design':'Local Design',
  'travel-phrases':'Travel '+tongue,'travel-essay':'Travel Essays',
  'railway-guide':language==='Japanese'?'Tokyo by Train':'City Walks by Train',
  'street-photo':language==='Japanese'?'Tokyo Street Photography':'City Street Photography',
  'illustration-book':'Illustrations of the Seasons','easy-japanese':'Everyday '+tongue,
  'japanese-dictionary':tongue+' Pocket Dictionary'
 };
 return titles[book.id]||'Book';
}
export function bookEnglishDescription(book,language='Japanese'){
 const [city,tongue]=bookPlaces[language]||bookPlaces.Japanese;
 return book.descriptionEn.replace(/Tokyo/g,city).replace(/Japanese/g,tongue);
}
export function bookTitleGlosses(language){return venueProducts.filter(b=>b.venue==='bookstore').map(book=>[L(book.ja,language),bookEnglishTitle(book,language)]);}
