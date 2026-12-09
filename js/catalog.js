import { marketProducts } from "./market-data.js?v=pause-18";
import { mallProducts } from "./mall-data.js?v=pause-18";
import { venueProducts } from "./venue-data.js?v=pause-18";
import {travelItems} from './travel-items.js?v=stay-36';

const catalog = [...marketProducts, ...venueProducts, ...mallProducts,...travelItems];

export function productById(productId) {
  return catalog.find((product) => product.id === productId);
}
