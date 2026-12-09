import { gamePrice } from "./game-prices.js?v=pause-18";
export const restaurantMenu = [
  { id: "shoyu-ramen", category: "ramen", type: "ramen", ja: "醤油ラーメン", romaji: "shoyu ramen", en: "Shoyu Ramen", price: 980, broth: "shoyu", sprite: 0, aliases: ["しょうゆラーメン", "醤油", "shoyu", "soy sauce ramen"] },
  { id: "miso-ramen", category: "ramen", type: "ramen", ja: "味噌ラーメン", romaji: "miso ramen", en: "Miso Ramen", price: 1050, broth: "miso", sprite: 1, aliases: ["みそラーメン", "味噌", "miso"] },
  { id: "tonkotsu-ramen", category: "ramen", type: "ramen", ja: "豚骨ラーメン", romaji: "tonkotsu ramen", en: "Tonkotsu Ramen", price: 1100, broth: "tonkotsu", sprite: 2, aliases: ["とんこつラーメン", "豚骨", "tonkotsu", "pork ramen"] },
  { id: "spicy-ramen", category: "ramen", type: "ramen", ja: "辛味噌ラーメン", romaji: "kara miso ramen", en: "Spicy Miso Ramen", price: 1150, broth: "spicy", sprite: 3, aliases: ["辛いラーメン", "からみそラーメン", "spicy ramen", "hot ramen"] },
  { id: "gyoza", category: "small", type: "food", ja: "焼き餃子", romaji: "yaki gyoza", en: "Pan-Fried Gyoza", price: 480, sprite: 4, aliases: ["餃子", "ぎょうざ", "gyoza", "dumplings"] },
  { id: "edamame", category: "small", type: "food", ja: "枝豆", romaji: "edamame", en: "Edamame", price: 380, sprite: 5, aliases: ["えだまめ", "soy beans", "soybeans"] },
  { id: "karaage", category: "small", type: "food", ja: "鶏の唐揚げ", romaji: "tori no karaage", en: "Chicken Karaage", price: 620, sprite: 6, aliases: ["唐揚げ", "からあげ", "karaage", "fried chicken"] },
  { id: "takoyaki", category: "small", type: "food", ja: "たこ焼き", romaji: "takoyaki", en: "Takoyaki", price: 580, sprite: 7, aliases: ["たこやき", "octopus balls"] },
  { id: "yakitori", category: "izakaya", type: "food", ja: "焼き鳥盛り合わせ", romaji: "yakitori moriawase", en: "Assorted Yakitori", price: 780, sprite: 8, aliases: ["焼き鳥", "やきとり", "yakitori", "chicken skewers"] },
  { id: "fried-rice", category: "izakaya", type: "food", ja: "炒飯", romaji: "chahan", en: "Fried Rice", price: 680, sprite: 9, aliases: ["チャーハン", "ちゃーはん", "chahan"] },
  { id: "grilled-mackerel", category: "izakaya", type: "food", ja: "さばの塩焼き", romaji: "saba no shioyaki", en: "Grilled Mackerel", price: 720, sprite: 10, aliases: ["さば", "鯖", "mackerel"] },
  { id: "oolong-tea", category: "soft", type: "drink", ja: "ウーロン茶", romaji: "uroncha", en: "Oolong Tea", price: 320, sprite: 11, aliases: ["烏龍茶", "oolong", "tea"] },
  { id: "cola", category: "soft", type: "drink", ja: "コーラ", romaji: "kora", en: "Cola", price: 350, sprite: 12, aliases: ["coke", "coca cola"] },
  { id: "draft-beer", category: "alcohol", type: "drink", ja: "生ビール", romaji: "nama biru", en: "Draft Beer", price: 580, sprite: 13, aliases: ["ビール", "なまビール", "beer"] },
  { id: "highball", category: "alcohol", type: "drink", ja: "ハイボール", romaji: "haiboru", en: "Whisky Highball", price: 520, sprite: 14, aliases: ["highball", "whiskey highball"] },
];

restaurantMenu.forEach((item) => { item.price = gamePrice(item.price); });
export const menuCategories = [
  { id: "ramen", ja: "ラーメン", en: "Ramen" },
  { id: "small", ja: "おつまみ", en: "Small Plates" },
  { id: "izakaya", ja: "一品料理", en: "Izakaya Dishes" },
  { id: "soft", ja: "ソフトドリンク", en: "Soft Drinks" },
  { id: "alcohol", ja: "お酒", en: "Alcohol" },
];
