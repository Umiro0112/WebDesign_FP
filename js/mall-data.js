import { gamePrice } from "./game-prices.js?v=pause-18";
const item = (id, store, icon, ja, en, price, description, descriptionEn, options = []) => ({ id, store, icon, ja, en, price: gamePrice(price, "mall"), description, descriptionEn, options, type: "daily", effect: "" });

export const mallProducts = [
  item("mall-linen-shirt", "fashion", "👕", "リネンシャツ", "Linen Shirt", 4900, "旅行にも着やすい軽いシャツ。", "A lightweight shirt that packs easily.", [{ name: "サイズ", en: "Size", values: ["S", "M", "L"] }, { name: "色", en: "Color", values: ["White", "Navy", "Beige"] }]),
  item("mall-light-jacket", "fashion", "🧥", "ライトジャケット", "Light Jacket", 7900, "季節の変わり目に便利な上着。", "A versatile jacket for changing weather.", [{ name: "サイズ", en: "Size", values: ["S", "M", "L"] }, { name: "色", en: "Color", values: ["Olive", "Navy", "Sand"] }]),
  item("mall-sneakers", "fashion", "👟", "キャンバススニーカー", "Canvas Sneakers", 6500, "街歩き向けの軽いスニーカー。", "Light sneakers made for walking.", [{ name: "サイズ", en: "Size", values: ["23.5", "24.5", "25.5", "26.5"] }]),
  item("mall-furoshiki", "gifts", "🎁", "風呂敷", "Furoshiki Cloth", 1800, "包み方を変えて使える布。", "A reusable Japanese wrapping cloth.", [{ name: "柄", en: "Pattern", values: ["Waves", "Flowers", "Geometric"] }]),
  item("mall-teacup", "gifts", "🍵", "湯のみ", "Japanese Teacup", 2400, "手仕事の小さな湯のみ。", "A small handcrafted teacup.", [{ name: "色", en: "Color", values: ["Blue", "White", "Green"] }]),
  item("mall-postcards", "gifts", "💌", "絵はがきセット", "Postcard Set", 900, "東京の風景を描いた6枚セット。", "Six illustrated Tokyo postcards."),
  item("mall-tote", "lifestyle", "👜", "帆布トート", "Canvas Tote", 3200, "丈夫で折りたためるバッグ。", "A sturdy, foldable canvas bag.", [{ name: "色", en: "Color", values: ["Natural", "Black", "Red"] }]),
  item("mall-umbrella", "lifestyle", "☂️", "折りたたみ傘", "Travel Umbrella", 2600, "軽量で持ち運びやすい傘。", "A compact lightweight umbrella.", [{ name: "色", en: "Color", values: ["Navy", "Mint", "Yellow"] }]),
  item("mall-hand-towel", "lifestyle", "🧣", "ハンドタオル", "Hand Towel", 1200, "柔らかい綿の小さなタオル。", "A soft cotton hand towel.", [{ name: "色", en: "Color", values: ["Pink", "Blue", "Cream"] }]),
];

export const mallStores = {
  fashion: { ja: "ファッション", en: "Fashion", floor: "西側", accent: "#d98272" },
  gifts: { ja: "ギフト", en: "Gifts", floor: "正面", accent: "#d5a84f" },
  lifestyle: { ja: "ライフスタイル", en: "Lifestyle", floor: "東側", accent: "#6f9d8b" },
};

export function mallProductById(id) { return mallProducts.find((product) => product.id === id); }
export function productsForMallStore(store) { return mallProducts.filter((product) => product.store === store); }
