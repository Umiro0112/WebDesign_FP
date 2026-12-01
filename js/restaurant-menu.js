export const restaurantMenu = [
  { id: "shoyu-ramen", category: "ramen", type: "ramen", ja: "醤油ラーメン", en: "Shoyu Ramen", price: 980, broth: "shoyu", aliases: ["しょうゆラーメン", "醤油", "shoyu", "soy sauce ramen"] },
  { id: "miso-ramen", category: "ramen", type: "ramen", ja: "味噌ラーメン", en: "Miso Ramen", price: 1050, broth: "miso", aliases: ["みそラーメン", "味噌", "miso"] },
  { id: "shio-ramen", category: "ramen", type: "ramen", ja: "塩ラーメン", en: "Shio Ramen", price: 950, broth: "shio", aliases: ["しおラーメン", "塩", "shio", "salt ramen"] },
  { id: "tonkotsu-ramen", category: "ramen", type: "ramen", ja: "豚骨ラーメン", en: "Tonkotsu Ramen", price: 1100, broth: "tonkotsu", aliases: ["とんこつラーメン", "豚骨", "tonkotsu", "pork ramen"] },
  { id: "spicy-ramen", category: "ramen", type: "ramen", ja: "辛味噌ラーメン", en: "Spicy Miso Ramen", price: 1150, broth: "spicy", aliases: ["辛いラーメン", "からみそラーメン", "spicy ramen", "hot ramen"] },
  { id: "veggie-ramen", category: "ramen", type: "ramen", ja: "野菜ラーメン", en: "Vegetable Ramen", price: 1080, broth: "vegetable", aliases: ["やさいラーメン", "野菜", "veggie ramen", "veg ramen"] },

  { id: "gyoza", category: "small", type: "food", ja: "焼き餃子", en: "Pan-Fried Gyoza", price: 480, aliases: ["餃子", "ぎょうざ", "gyoza", "dumplings"] },
  { id: "edamame", category: "small", type: "food", ja: "枝豆", en: "Edamame", price: 380, aliases: ["えだまめ", "soy beans", "soybeans"] },
  { id: "karaage", category: "small", type: "food", ja: "鶏の唐揚げ", en: "Chicken Karaage", price: 620, aliases: ["唐揚げ", "からあげ", "karaage", "fried chicken"] },
  { id: "takoyaki", category: "small", type: "food", ja: "たこ焼き", en: "Takoyaki", price: 580, aliases: ["たこやき", "octopus balls"] },
  { id: "cucumber", category: "small", type: "food", ja: "たたききゅうり", en: "Seasoned Cucumber", price: 420, aliases: ["きゅうり", "cucumber"] },
  { id: "potato-salad", category: "small", type: "food", ja: "ポテトサラダ", en: "Potato Salad", price: 450, aliases: ["ポテサラ", "potesara", "potato"] },

  { id: "yakitori", category: "izakaya", type: "food", ja: "焼き鳥盛り合わせ", en: "Assorted Yakitori", price: 780, aliases: ["焼き鳥", "やきとり", "yakitori", "chicken skewers"] },
  { id: "pork-belly", category: "izakaya", type: "food", ja: "豚バラ串", en: "Pork Belly Skewers", price: 650, aliases: ["豚バラ", "ぶたばら", "pork skewers"] },
  { id: "grilled-mackerel", category: "izakaya", type: "food", ja: "さばの塩焼き", en: "Grilled Mackerel", price: 720, aliases: ["さば", "鯖", "mackerel"] },
  { id: "agedashi-tofu", category: "izakaya", type: "food", ja: "揚げ出し豆腐", en: "Agedashi Tofu", price: 560, aliases: ["あげだしどうふ", "tofu"] },
  { id: "fried-rice", category: "izakaya", type: "food", ja: "炒飯", en: "Fried Rice", price: 680, aliases: ["チャーハン", "ちゃーはん", "chahan"] },
  { id: "rice", category: "izakaya", type: "food", ja: "白ごはん", en: "Steamed Rice", price: 250, aliases: ["ご飯", "ごはん", "rice"] },

  { id: "oolong-tea", category: "soft", type: "drink", ja: "ウーロン茶", en: "Oolong Tea", price: 320, aliases: ["烏龍茶", "oolong"] },
  { id: "green-tea", category: "soft", type: "drink", ja: "緑茶", en: "Green Tea", price: 320, aliases: ["お茶", "りょくちゃ", "tea"] },
  { id: "cola", category: "soft", type: "drink", ja: "コーラ", en: "Cola", price: 350, aliases: ["coke", "coca cola"] },
  { id: "ginger-ale", category: "soft", type: "drink", ja: "ジンジャーエール", en: "Ginger Ale", price: 350, aliases: ["ginger"] },
  { id: "ramune", category: "soft", type: "drink", ja: "ラムネ", en: "Ramune Soda", price: 380, aliases: ["ramune", "soda"] },

  { id: "draft-beer", category: "alcohol", type: "drink", ja: "生ビール", en: "Draft Beer", price: 580, aliases: ["ビール", "なまビール", "beer"] },
  { id: "highball", category: "alcohol", type: "drink", ja: "ハイボール", en: "Whisky Highball", price: 520, aliases: ["highball", "whiskey highball"] },
  { id: "lemon-sour", category: "alcohol", type: "drink", ja: "レモンサワー", en: "Lemon Sour", price: 500, aliases: ["lemon chu hai", "lemon chuhai"] },
  { id: "sake", category: "alcohol", type: "drink", ja: "日本酒", en: "Sake", price: 650, aliases: ["にほんしゅ", "nihonshu", "rice wine"] },
  { id: "plum-wine", category: "alcohol", type: "drink", ja: "梅酒", en: "Plum Wine", price: 550, aliases: ["うめしゅ", "umeshu", "plum sake"] },
];

export const menuCategories = [
  { id: "ramen", ja: "ラーメン", en: "Ramen" },
  { id: "small", ja: "小皿・おつまみ", en: "Small Plates" },
  { id: "izakaya", ja: "居酒屋料理", en: "Izakaya Dishes" },
  { id: "soft", ja: "ソフトドリンク", en: "Soft Drinks" },
  { id: "alcohol", ja: "お酒", en: "Alcohol" },
];
