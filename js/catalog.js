import {bookEnglishTitle,bookEnglishDescription} from './book-glosses.js?v=neighbors-88';
import {marketProductById} from './market-regions.js?v=neighbors-88';
import {activeLanguage} from './locale-core.js?v=neighbors-88';
import { marketProducts } from "./market-data.js?v=pause-18";
import { mallProducts } from "./mall-data.js?v=pause-18";
import { venueProducts } from "./venue-data.js?v=pause-18";
import {travelItems} from './travel-items.js?v=stay-36';

const catalog = [...marketProducts, ...venueProducts, ...mallProducts,...travelItems];

export function productById(productId) {
  const item=marketProductById(productId,activeLanguage()) || catalog.find((product) => product.id === productId);
  return item?.type==='book'?{...item,en:bookEnglishTitle(item,activeLanguage()),descriptionEn:bookEnglishDescription(item,activeLanguage())}:item;
}
