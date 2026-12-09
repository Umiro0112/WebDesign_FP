import { gamePrice } from "./game-prices.js?v=pause-18";
export const marketFixtures = [
  { id: "snacks", label: "お菓子", request: "お菓子を探しています。", color: "#d7a358" },
  { id: "fresh", label: "おにぎり・お弁当・パン", request: "おにぎりやお弁当はどこですか？", color: "#95ad7e" },
  { id: "instant", label: "カップ麺・即席食品", request: "カップ麺を探しています。", color: "#d58c71" },
  { id: "drinks", label: "お飲み物", request: "飲み物はどこですか？", color: "#82b1bd" },
  { id: "frozen", label: "アイス・日用品", request: "アイスや日用品を探しています。", color: "#9a9ac6" },
];

export const marketProducts = [
  { id: "sea-salt-chips", fixture: "snacks", icon: "🥔", ja: "うすしおポテトチップス", en: "Sea Salt Chips", price: 168, description: "軽い塩味のポテトチップス。", descriptionEn: "Lightly salted potato chips.", type: "food", effect: "Mood +4", x: 10, y: 10, w: 18, h: 25 },
  { id: "butter-cookies", fixture: "snacks", icon: "🍪", ja: "バタークッキー", en: "Butter Cookies", price: 198, description: "サクサク食感のクッキー。", descriptionEn: "Crisp butter cookies.", type: "food", effect: "Energy +4", x: 30, y: 35, w: 18, h: 20 },
  { id: "fruit-candy", fixture: "snacks", icon: "🍬", ja: "フルーツキャンディ", en: "Fruit Candy", price: 138, description: "いろいろな果物味のキャンディ。", descriptionEn: "Assorted fruit candy.", type: "food", effect: "Mood +3", x: 50, y: 57, w: 18, h: 18 },
  { id: "milk-chocolate", fixture: "snacks", icon: "🍫", ja: "ミルクチョコレート", en: "Milk Chocolate", price: 178, description: "なめらかな板チョコ。", descriptionEn: "Smooth milk chocolate.", type: "food", effect: "Energy +5", x: 70, y: 75, w: 18, h: 18 },

  { id: "salmon-onigiri", fixture: "fresh", icon: "🍙", ja: "鮭おにぎり", en: "Salmon Onigiri", price: 178, description: "鮭入りの定番おにぎり。", descriptionEn: "Rice ball filled with salmon.", type: "food", effect: "Hunger +12", x: 8, y: 7, w: 20, h: 22 },
  { id: "egg-sandwich", fixture: "fresh", icon: "🥪", ja: "たまごサンド", en: "Egg Sandwich", price: 298, description: "ふんわりパンのたまごサンド。", descriptionEn: "Soft bread with egg filling.", type: "food", effect: "Hunger +14", x: 28, y: 28, w: 20, h: 20 },
  { id: "karaage-bento", fixture: "fresh", icon: "🍱", ja: "唐揚げ弁当", en: "Karaage Bento", price: 598, description: "唐揚げとご飯のお弁当。", descriptionEn: "Fried chicken bento with rice.", type: "food", effect: "Hunger +25", x: 50, y: 48, w: 21, h: 21 },
  { id: "melon-bread", fixture: "fresh", icon: "🍞", ja: "メロンパン", en: "Melon Bread", price: 168, description: "外はサクサク、中はふんわり。", descriptionEn: "Crisp outside and soft inside.", type: "food", effect: "Hunger +9", x: 70, y: 73, w: 20, h: 18 },

  { id: "shoyu-cup-noodles", fixture: "instant", icon: "🍜", ja: "醤油カップ麺", en: "Shoyu Cup Noodles", price: 248, description: "醤油スープのカップ麺。", descriptionEn: "Cup noodles with soy sauce broth.", type: "food", effect: "Hunger +18", x: 9, y: 13, w: 20, h: 21 },
  { id: "miso-soup", fixture: "instant", icon: "🥣", ja: "即席みそ汁", en: "Instant Miso Soup", price: 148, description: "お湯を注ぐだけのみそ汁。", descriptionEn: "Instant miso soup.", type: "food", effect: "Energy +7", x: 31, y: 35, w: 18, h: 19 },
  { id: "curry-rice", fixture: "instant", icon: "🍛", ja: "レトルトカレー", en: "Ready Curry", price: 328, description: "温めて食べる日本風カレー。", descriptionEn: "Ready-to-heat Japanese curry.", type: "food", effect: "Hunger +17", x: 52, y: 55, w: 20, h: 20 },
  { id: "instant-yakisoba", fixture: "instant", icon: "🍝", ja: "即席焼きそば", en: "Instant Yakisoba", price: 278, description: "ソース味の即席焼きそば。", descriptionEn: "Instant noodles with savory sauce.", type: "food", effect: "Hunger +16", x: 72, y: 75, w: 19, h: 18 },

  { id: "green-tea", fixture: "drinks", icon: "🍵", ja: "緑茶", en: "Green Tea", price: 158, description: "すっきりした無糖の緑茶。", descriptionEn: "Refreshing unsweetened green tea.", type: "drink", effect: "Energy +6", x: 8, y: 10, w: 22, h: 19 },
  { id: "canned-coffee", fixture: "drinks", icon: "☕", ja: "缶コーヒー", en: "Canned Coffee", price: 148, description: "ミルク入りの缶コーヒー。", descriptionEn: "Canned coffee with milk.", type: "drink", effect: "Energy +12", x: 31, y: 29, w: 20, h: 18 },
  { id: "orange-juice", fixture: "drinks", icon: "🧃", ja: "オレンジジュース", en: "Orange Juice", price: 188, description: "果汁入りオレンジジュース。", descriptionEn: "Orange juice with real fruit.", type: "drink", effect: "Mood +7", x: 52, y: 48, w: 20, h: 19 },
  { id: "ramune-soda", fixture: "drinks", icon: "🥤", ja: "ラムネソーダ", en: "Ramune Soda", price: 178, description: "さわやかな炭酸飲料。", descriptionEn: "Bright, refreshing soda.", type: "drink", effect: "Mood +6", x: 72, y: 67, w: 20, h: 19 },

  { id: "vanilla-ice-cream", fixture: "frozen", icon: "🍨", ja: "バニラアイス", en: "Vanilla Ice Cream", price: 218, description: "濃厚なバニラアイス。", descriptionEn: "Rich vanilla ice cream.", type: "food", effect: "Mood +10", x: 6, y: 15, w: 20, h: 23 },
  { id: "ice-pop", fixture: "frozen", icon: "🍧", ja: "フルーツアイスバー", en: "Fruit Ice Pop", price: 158, description: "果物味のアイスバー。", descriptionEn: "Fruit-flavored ice pop.", type: "food", effect: "Mood +8", x: 27, y: 43, w: 20, h: 22 },
  { id: "pocket-tissues", fixture: "frozen", icon: "🧻", ja: "ポケットティッシュ", en: "Pocket Tissues", price: 128, description: "持ち歩きに便利なティッシュ。", descriptionEn: "Compact tissues for your bag.", type: "daily", effect: "", x: 53, y: 15, w: 18, h: 19 },
  { id: "toothbrush", fixture: "frozen", icon: "🪥", ja: "歯ブラシ", en: "Toothbrush", price: 248, description: "旅行用の歯ブラシ。", descriptionEn: "A compact travel toothbrush.", type: "daily", effect: "", x: 59, y: 55, w: 18, h: 24 },
  { id: "umbrella", fixture: "frozen", icon: "☂️", ja: "ビニール傘", en: "Umbrella", price: 698, description: "急な雨に使える透明傘。", descriptionEn: "A clear umbrella for sudden rain.", type: "daily", effect: "", x: 78, y: 36, w: 17, h: 45 },
];

marketProducts.forEach((item) => { item.price = gamePrice(item.price); });

export function productsForFixture(fixtureId) {
  return marketProducts.filter((product) => product.fixture === fixtureId);
}

export function productById(productId) {
  return marketProducts.find((product) => product.id === productId);
}
