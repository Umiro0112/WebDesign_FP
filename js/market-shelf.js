const shapes = {
  "sea-salt-chips": "bag", "butter-cookies": "box", "fruit-candy": "bag", "milk-chocolate": "chocolate",
  "salmon-onigiri": "rice", "egg-sandwich": "sandwich", "karaage-bento": "bento", "melon-bread": "bread",
  "shoyu-cup-noodles": "cup", "miso-soup": "bag", "curry-rice": "box", "instant-yakisoba": "bento",
  "green-tea": "bottle", "canned-coffee": "can", "orange-juice": "carton", "ramune-soda": "bottle",
  "vanilla-ice-cream": "cup", "ice-pop": "ice", "pocket-tissues": "box", "toothbrush": "brush", "umbrella": "umbrella",
};
export function marketPackage(item) {
  return `<span class="grocery-package grocery-${item.package || shapes[item.id] || "box"}"><span class="grocery-art" aria-hidden="true"><i></i><i></i><i></i></span><strong>${item.ja}</strong><span class="grocery-description">${item.description}</span></span>`;
}
export function marketShelf(fixture, products, count) {
  return `<section class="pharmacy-shelf-view grocery-shelf"><header><h2>${fixture.label}</h2><p>買い物かご　${count}/10</p></header><div class="pharmacy-shelf-rows">${products.map((item) => `<section><h3>${item.ja}</h3><div class="grocery-stock-row">${Array.from({ length: 3 }, () => `<button type="button" class="pharmacy-stock-item grocery-stock-item" data-market-product="${item.id}" style="--pack-color:${fixture.color}">${marketPackage(item)}<span class="pharmacy-price-tag">${item.ja}<b>¥${item.price}</b></span><span class="pharmacy-hover-description" lang="en" data-locale-ignore>${item.descriptionEn}</span></button>`).join("")}</div></section>`).join("")}</div></section>`;
}
