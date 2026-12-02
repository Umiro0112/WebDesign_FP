const product = (id, venue, zone, icon, ja, en, price, description, descriptionEn, type, effect, x, y, w, h) => ({ id, venue, zone, icon, ja, en, price, description, descriptionEn, type, effect, x, y, w, h });

export const venueProducts = [
  product("cafe-latte", "cafe", "menu", "☕", "カフェラテ", "Cafe Latte", 520, "エスプレッソとミルクの定番ドリンク。", "Espresso with steamed milk.", "drink", "Mood +10", 8, 12, 18, 25),
  product("matcha-latte", "cafe", "menu", "🍵", "抹茶ラテ", "Matcha Latte", 560, "香り豊かな抹茶とミルク。", "Matcha blended with milk.", "drink", "Mood +12", 29, 12, 18, 25),
  product("iced-coffee", "cafe", "menu", "🧊", "アイスコーヒー", "Iced Coffee", 450, "すっきりした深煎りコーヒー。", "Chilled dark-roast coffee.", "drink", "Energy +12", 51, 12, 18, 25),
  product("cheesecake", "cafe", "menu", "🍰", "チーズケーキ", "Cheesecake", 620, "濃厚でなめらかなケーキ。", "Rich and smooth cheesecake.", "food", "Mood +14", 18, 58, 22, 25),
  product("butter-croissant", "cafe", "menu", "🥐", "バタークロワッサン", "Butter Croissant", 380, "焼きたてのサクサク生地。", "Fresh, flaky pastry.", "food", "Hunger +10", 56, 58, 22, 25),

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
    name: "Bookstore", theme: "bookstore", counter: "BOOK DESK",
    zones: [{ id: "fiction", label: "FICTION", image: "assets/venues/bookstore-fiction.png" }, { id: "travel", label: "TRAVEL · DESIGN", image: "assets/venues/bookstore-travel.png" }],
    greeting: { ja: "何かお探しですか？", en: "Are you looking for something?" },
    confirm: { ja: "こちらの本でよろしいですか？", en: "Would you like to buy this book?" },
    recommendations: [{ label: "ミステリー / Mystery", productId: "mystery-novel" }, { label: "旅行 / Travel", productId: "tokyo-guide" }, { label: "デザイン / Design", productId: "japanese-design" }],
  },
  pharmacy: {
    name: "Pharmacy", theme: "pharmacy", counter: "PHARMACIST",
    zones: [{ id: "medicine", label: "MEDICINE", image: "assets/venues/pharmacy-medicine.png" }, { id: "care", label: "FIRST AID · CARE", image: "assets/venues/pharmacy-care.png" }],
    greeting: { ja: "今日はどうされましたか？", en: "How can I help you today?" },
    confirm: { ja: "こちらのお薬はいかがですか？", en: "Would you like this medicine?" },
    recommendations: [{ label: "頭痛 / Headache", productId: "pain-relief" }, { label: "かぜ / Cold", productId: "cold-medicine" }, { label: "胃の不調 / Stomach", productId: "stomach-remedy" }],
  },
};

export function venueProductById(id) { return venueProducts.find((item) => item.id === id); }
export function productsForVenueZone(venue, zone) { return venueProducts.filter((item) => item.venue === venue && item.zone === zone); }
