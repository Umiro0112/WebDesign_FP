import { marketProducts } from "./market-data.js";
import { mallProducts } from "./mall-data.js";
import { venueProducts } from "./venue-data.js";

const catalog = [...marketProducts, ...venueProducts, ...mallProducts];

export function productById(productId) {
  return catalog.find((product) => product.id === productId);
}
