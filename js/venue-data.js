import { gamePrice } from "./game-prices.js?v=pause-18";
const product = (id, venue, zone, icon, ja, en, price, description, descriptionEn, type, effect, x, y, w, h) => ({ id, venue, zone, icon, ja, en, price, description, descriptionEn, type, effect, x, y, w, h });

export const venueProducts = [
  product("cafe-latte", "cafe", "menu", "☕", "カフェラテ", "Cafe Latte", 520, "エスプレッソとミルクの定番ドリンク。", "Espresso with steamed milk.", "drink", "Mood +10", 8, 12, 18, 25),
  product("iced-coffee", "cafe", "menu", "🧊", "アイスコーヒー", "Iced Coffee", 450, "すっきりした深煎りコーヒー。", "Chilled dark-roast coffee.", "drink", "Energy +12", 51, 12, 18, 25),
  product("cheesecake", "cafe", "menu", "🍰", "チーズケーキ", "Cheesecake", 620, "濃厚でなめらかなケーキ。", "Rich and smooth cheesecake.", "food", "Mood +14", 18, 58, 22, 25),

  product("mystery-novel", "bookstore", "fiction", "📕", "ミステリー小説", "Mystery Novel", 880, "東京を舞台にした推理小説。", "A mystery set in Tokyo.", "book", "", 8, 14, 20, 28),
  product("short-stories", "bookstore", "fiction", "📘", "短編集", "Short Stories", 760, "日常を描いた読みやすい短編集。", "Accessible stories about daily life.", "book", "", 31, 14, 20, 28),
  product("graphic-novel", "bookstore", "fiction", "📗", "グラフィックノベル", "Graphic Novel", 980, "絵と文章で楽しむ物語。", "A story told through art and text.", "book", "", 57, 14, 20, 28),
  product("tokyo-guide", "bookstore", "travel", "🗺️", "東京ガイド", "Tokyo Guide", 1200, "街歩きに便利な旅行ガイド。", "A practical guide to exploring Tokyo.", "book", "", 8, 15, 21, 28),
  product("japanese-design", "bookstore", "travel", "🎨", "日本のデザイン", "Japanese Design", 1800, "現代の日本デザインを紹介する本。", "A visual survey of Japanese design.", "book", "", 39, 15, 23, 28),
  product("travel-phrases", "bookstore", "travel", "📙", "旅の日本語", "Travel Japanese", 980, "旅行で使える表現を集めた本。", "Useful Japanese phrases for travel.", "book", "", 69, 15, 21, 28),

  product("cold-medicine", "pharmacy", "medicine", "💊", "かぜ薬", "Cold Medicine", 1280, "発熱、鼻水、のどの痛みに。", "For fever, runny nose, and sore throat.", "medicine", "Comfort +15", 8, 15, 20, 25),
  product("pain-relief", "pharmacy", "medicine", "💊", "鎮痛薬", "Pain Relief", 980, "頭痛や軽い痛みに。", "For headaches and minor pain.", "medicine", "Comfort +12", 31, 15, 20, 25),
  product("stomach-remedy", "pharmacy", "medicine", "🧴", "胃腸薬", "Stomach Remedy", 850, "胃の不快感や食べ過ぎに。", "For stomach discomfort.", "medicine", "Comfort +10", 56, 15, 20, 25),
  product("eye-drops", "pharmacy", "medicine", "💧", "目薬", "Eye Drops", 780, "乾燥した目をうるおします。", "Relieves dry eyes.", "medicine", "Comfort +8", 75, 52, 17, 25),
  product("first-aid-kit", "pharmacy", "care", "🩹", "救急セット", "First-Aid Kit", 1480, "旅行に便利な小型救急セット。", "A compact travel first-aid kit.", "daily", "", 8, 18, 23, 28),
  product("face-masks", "pharmacy", "care", "😷", "マスク", "Face Masks", 498, "個包装の不織布マスク。", "Individually wrapped face masks.", "daily", "", 39, 18, 22, 28),
  product("vitamins", "pharmacy", "care", "🟡", "ビタミン剤", "Vitamins", 1180, "毎日の栄養補助に。", "Daily nutritional support.", "medicine", "Energy +8", 68, 18, 21, 28),
];

const bookExtras = [
  ["travel-essay", "travel", "旅のエッセイ", 820, "旅先で出会った人や風景の物語。", "Personal stories about people and places encountered while traveling."],
  ["railway-guide", "travel", "電車でめぐる東京", 1100, "電車で行ける街歩きコース。", "Walking routes around Tokyo, organized by train line."],
  ["street-photo", "design", "東京の街角", 2200, "東京の日常を写した写真集。", "A photo collection of everyday life in Tokyo."],
  ["illustration-book", "design", "季節のイラスト", 1600, "四季を描いたイラスト作品集。", "An illustrated collection inspired by the four seasons."],
  ["easy-japanese", "language", "やさしい日本語", 1320, "日常会話を例文とともに学ぶ本。", "Everyday Japanese explained through short example sentences."],
  ["japanese-dictionary", "language", "小さな日本語辞典", 1540, "持ち歩ける日常語の辞典。", "A pocket dictionary of everyday Japanese words."],
];
venueProducts.find((item) => item.id === "japanese-design").zone = "design";
venueProducts.find((item) => item.id === "travel-phrases").zone = "language";
bookExtras.forEach(([id, zone, ja, price, description, descriptionEn]) => venueProducts.push({ id, venue: "bookstore", zone, icon: "📚", ja, en: ja, price, description, descriptionEn, type: "book", effect: "" }));
export const bookstoreCategories = [
  { id: "fiction", label: "小説・エッセイ", request: "小説を探しています。", color: "#b66e5b" },
  { id: "travel", label: "旅行・街歩き", request: "旅行ガイドはどこですか？", color: "#739b86" },
  { id: "design", label: "アート・写真", request: "アートや写真の本を見たいです。", color: "#b59858" },
  { id: "language", label: "日本語・辞典", request: "日本語の勉強に使う本はありますか？", color: "#728fae" },
];

export const pharmacyCategories = [
  { id: "head", label: "頭痛・痛み", symptom: "頭が痛いです。", color: "#d77979", names: ["頭痛薬", "鎮痛薬", "冷却シート"], descriptions: ["頭痛や痛みのケア", "痛みをやわらげるお薬", "額を冷やすシート"], english: ["A medicine for headache relief. Ask the pharmacist before use.", "A pain relief medicine. Check the package and ask the pharmacist if it suits you.", "A cooling sheet placed on the forehead for comfort."] },
  { id: "cold", label: "かぜ・のど", symptom: "かぜ気味で、のどが痛いです。", color: "#dba259", names: ["かぜ薬", "のど飴", "のどスプレー"], descriptions: ["かぜの症状に", "のどをうるおす飴", "のどのケアに"], english: ["A cold symptom medicine. Ask the pharmacist which product is appropriate.", "Lozenges that help soothe a dry throat.", "A spray for throat care. Check the instructions before use."] },
  { id: "stomach", label: "胃腸の不調", symptom: "胃の調子が悪いです。", color: "#82ad80", names: ["胃腸薬", "整腸薬", "胃薬"], descriptions: ["胃の不快感に", "おなかの調子を整える", "食べ過ぎなどの不快感に"], english: ["A medicine for stomach discomfort. Tell the pharmacist about your symptoms.", "A product for digestive health. Ask the pharmacist before choosing.", "A stomach care medicine. Different stomach symptoms may need different treatment."] },
  { id: "allergy", label: "鼻・アレルギー", symptom: "花粉症で鼻水が出ます。", color: "#ac91c5", names: ["鼻炎薬", "鼻スプレー", "やわらかティッシュ"], descriptions: ["鼻水やくしゃみに", "鼻のケアに", "鼻にやさしい使い心地"], english: ["A medicine for allergy symptoms such as a runny nose. Some products cause drowsiness.", "A nasal care spray. Ask the pharmacist how this product is used.", "Soft tissues for frequent nose wiping."] },
  { id: "eyes", label: "目の乾燥", symptom: "目が乾いています。", color: "#74a9ca", names: ["目薬", "人工涙液", "温熱アイマスク"], descriptions: ["乾いた目をうるおす", "目のうるおい補給に", "目元をやさしく温める"], english: ["Eye drops for dry eyes. Check whether they are suitable for contact lenses.", "Artificial tears help moisten dry eyes. Ask the pharmacist about suitable products.", "A warming eye mask for relaxation around the eyes."] },
  { id: "skin", label: "かゆみ・虫さされ", symptom: "虫に刺されて、かゆいです。", color: "#d4b55b", names: ["かゆみ止め", "虫さされの薬", "保湿クリーム"], descriptions: ["皮膚のかゆみに", "虫さされのケアに", "乾燥した肌をうるおす"], english: ["An anti-itch product for skin discomfort. Ask the pharmacist which type is suitable.", "A topical product for insect bites. Read the package before use.", "A moisturizer that helps keep dry skin hydrated."] },
];
for (let i = venueProducts.length - 1; i >= 0; i--) if (venueProducts[i].venue === "pharmacy") venueProducts.splice(i, 1);
pharmacyCategories.forEach((category) => category.names.forEach((name, index) => venueProducts.push({ id: `pharmacy-${category.id}-${index}`, venue: "pharmacy", zone: category.id, icon: "▣", ja: name, en: name, price: [980, 680, 480][index], description: category.descriptions[index], descriptionEn: category.english[index], type: "daily", effect: "", color: category.color })));

venueProducts.forEach((item) => { item.price = gamePrice(item.price); });
export const venueConfigs = {
  cafe: {
    name: "Café", theme: "cafe", counter: "ORDER", pickup: true,
    zones: [{ id: "menu", label: "MENU · PASTRIES", image: "assets/venues/cafe-menu.png" }],
    greeting: { ja: "ご注文をお伺いします。", en: "What can I get for you?" },
    confirm: { ja: "こちらでよろしいですか？", en: "Would you like to order this?" },
    waiting: { ja: "ただいまお作りします。", en: "We’ll prepare that for you now." },
    ready: { ja: "お待たせしました。", en: "Thank you for waiting. Your order is ready." },
  },
  bookstore: {
    name: "Bookstore", theme: "bookstore", counter: "お会計",
    zones: bookstoreCategories,
    greeting: { ja: "何かお探しですか？", en: "Are you looking for something?" },
    confirm: { ja: "こちらの本でよろしいですか？", en: "Would you like to buy this book?" },
    recommendations: bookstoreCategories.map((category) => ({ label: category.request, productId: venueProducts.find((item) => item.venue === "bookstore" && item.zone === category.id).id })),
  },
  pharmacy: {
    name: "Pharmacy", theme: "pharmacy", counter: "PHARMACIST",
    zones: pharmacyCategories.map(({ id, label }) => ({ id, label })),
    greeting: { ja: "今日はどうされましたか？", en: "How can I help you today?" },
    confirm: { ja: "こちらのお薬はいかがですか？", en: "Would you like this medicine?" },
    recommendations: pharmacyCategories.map((category) => ({ label: category.symptom, productId: `pharmacy-${category.id}-0` })),
  },
};

export function venueProductById(id) { return venueProducts.find((item) => item.id === id); }
export function productsForVenueZone(venue, zone) { return venueProducts.filter((item) => item.venue === venue && item.zone === zone); }
