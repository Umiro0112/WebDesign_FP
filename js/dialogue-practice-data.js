const line = (ja, en) => ({ ja, en });
const option = (ja, en, replyJa, replyEn, id) => ({ id, ja, en, reply: line(replyJa, replyEn) });

export const dialoguePracticeData = {
  restaurant: {
    name: "一番ラーメン",
    branch: {
      prompt: line("今日は何になさいますか？", "What would you like today?"),
      options: [
        option("ラーメンをお願いします。", "Ramen, please.", "かしこまりました。", "Certainly.", "meal"),
        option("飲み物だけお願いします。", "Just a drink, please.", "お飲み物ですね。", "A drink, then.", "drink"),
      ],
    },
    steps: [
      { type: "choice", staff: line("おすすめは味噌ラーメンです。", "I recommend the miso ramen."), options: [line("それをお願いします。", "I'll have that, please."), line("お会計をお願いします。", "The check, please."), line("駅はどこですか？", "Where is the station?")], correct: 0, reply: line("はい、少々お待ちください。", "Certainly. Please wait a moment."), meaning: "I'll have that, please." },
      { type: "input", staff: line("ほかにご注文はありますか？", "Would you like anything else?"), answer: "いいえ、以上です。", accepted: ["いいえ以上です", "いいえ、以上です"], reply: line("かしこまりました。", "Certainly."), meaning: "No, that will be all." },
    ],
  },
  market: {
    name: "722",
    branch: {
      prompt: line("袋はご利用ですか？", "Would you like a bag?"),
      options: [
        option("はい、お願いします。", "Yes, please.", "かしこまりました。", "Certainly.", "bag"),
        option("いいえ、結構です。", "No, thank you.", "かしこまりました。", "Certainly.", "no-bag"),
      ],
    },
    steps: [
      { type: "build", staff: line("こちらでお会計しますか？", "Would you like to check out here?"), tokens: ["お願いします", "はい、"], answer: "はい、お願いします。", reply: line("商品をお預かりします。", "I'll take your items."), meaning: "Yes, please." },
      { type: "choice", staff: line("お支払い方法はいかがなさいますか？", "How would you like to pay?"), options: [line("カードでお願いします。", "By card, please."), line("温めてください。", "Please heat it up."), line("これはいくらですか？", "How much is this?")], correct: 0, reply: line("カードをこちらにお願いします。", "Please place your card here."), meaning: "By card, please." },
    ],
  },
  cafe: {
    name: "喫茶ひなた",
    branch: {
      prompt: line("コーヒーはホットとアイス、どちらになさいますか？", "Would you like your coffee hot or iced?"),
      options: [
        option("ホットでお願いします。", "Hot, please.", "ホットですね。", "Hot, certainly.", "hot"),
        option("アイスでお願いします。", "Iced, please.", "アイスですね。", "Iced, certainly.", "iced"),
      ],
    },
    steps: [
      { type: "choice", staff: line("サイズはいかがなさいますか？", "What size would you like?"), options: [line("Mサイズをお願いします。", "A medium, please."), line("本を探しています。", "I'm looking for a book."), line("二時間お願いします。", "Two hours, please.")], correct: 0, reply: line("Mサイズですね。", "A medium, certainly."), meaning: "A medium, please." },
      { type: "input", staff: line("お砂糖はお使いになりますか？", "Would you like sugar?"), answer: "砂糖は要りません。", accepted: ["砂糖はいりません", "砂糖は要りません"], reply: line("かしこまりました。", "Certainly."), meaning: "I don't need sugar." },
    ],
  },
  bookstore: {
    name: "青空書店",
    branch: {
      prompt: line("どんな本をお探しですか？", "What kind of book are you looking for?"),
      options: [
        option("旅行の本を探しています。", "I'm looking for a travel book.", "旅行の本はこちらです。", "Travel books are over here.", "travel"),
        option("小説を探しています。", "I'm looking for a novel.", "小説はこちらです。", "Novels are over here.", "novel"),
      ],
    },
    steps: [
      { type: "build", staff: line("何かお手伝いしましょうか？", "May I help you?"), tokens: ["探して", "東京の", "います", "ガイドを"], answer: "東京のガイドを探しています。", reply: line("こちらをご覧ください。", "Please take a look here."), meaning: "I'm looking for a guide to Tokyo." },
      { type: "input", staff: line("こちらの本でよろしいですか？", "Would this book be all right?"), answer: "この本を見せてください。", accepted: ["この本を見せてください"], reply: line("どうぞ、ご覧ください。", "Of course. Please have a look."), meaning: "Please show me this book." },
    ],
  },
  pharmacy: {
    name: "さくら薬局",
    branch: {
      prompt: line("今日はどうされましたか？", "How can I help you today?"),
      options: [
        option("頭が痛いです。", "I have a headache.", "いつからですか？", "Since when?", "headache"),
        option("お腹が痛いです。", "I have a stomachache.", "いつからですか？", "Since when?", "stomach"),
      ],
    },
    steps: [
      { type: "choice", staff: line("いつから痛いですか？", "Since when has it hurt?"), options: [line("今朝からです。", "Since this morning."), line("カードでお願いします。", "By card, please."), line("一名です。", "One person.")], correct: 0, reply: line("わかりました。", "I understand."), meaning: "Since this morning." },
      { type: "build", staff: line("何かご質問はありますか？", "Do you have any questions?"), tokens: ["いい", "飲めば", "食後に", "ですか"], answer: "食後に飲めばいいですか？", reply: line("はい、食後にお飲みください。", "Yes, please take it after eating."), meaning: "Should I take it after eating?" },
    ],
  },
  karaoke: {
    name: "カラオケ星空",
    branch: {
      prompt: line("何時間ご利用ですか？", "How many hours would you like?"),
      options: [
        option("一時間お願いします。", "One hour, please.", "一時間ですね。", "One hour, certainly.", "one-hour"),
        option("二時間お願いします。", "Two hours, please.", "二時間ですね。", "Two hours, certainly.", "two-hours"),
      ],
    },
    steps: [
      { type: "input", staff: line("何名様ですか？", "How many people are in your party?"), answer: "二人です。", accepted: ["二人です", "2人です"], reply: line("二名様ですね。", "Two people, certainly."), meaning: "There are two of us." },
      { type: "choice", staff: line("ドリンクはいかがなさいますか？", "Which drink option would you like?"), options: [line("ドリンクバーをお願いします。", "The drink bar, please."), line("試着してもいいですか？", "May I try it on?"), line("薬をください。", "Please give me medicine.")], correct: 0, reply: line("ドリンクバーをお付けします。", "I'll add the drink bar."), meaning: "The drink bar, please." },
    ],
  },
  "shopping-mall": {
    name: "ひかりモール",
    branch: {
      prompt: line("何かお探しですか？", "Are you looking for something?"),
      options: [
        option("服を探しています。", "I'm looking for clothes.", "二階にございます。", "They are on the second floor.", "fashion"),
        option("お土産を探しています。", "I'm looking for souvenirs.", "一階にございます。", "They are on the first floor.", "gifts"),
      ],
    },
    steps: [
      { type: "build", staff: line("こちらの商品はいかがですか？", "How about this item?"), tokens: ["いい", "試着しても", "ですか"], answer: "試着してもいいですか？", reply: line("はい、試着室へどうぞ。", "Yes, please use the fitting room."), meaning: "May I try it on?" },
      { type: "choice", staff: line("ギフト用ですか？", "Is this a gift?"), options: [line("はい、包んでください。", "Yes, please wrap it."), line("今朝からです。", "Since this morning."), line("一時間お願いします。", "One hour, please.")], correct: 0, reply: line("かしこまりました。", "Certainly."), meaning: "Yes, please wrap it." },
    ],
  },
  hotel: {
    name: "ホテル青葉",
    branch: {
      prompt: line("ご予約はございますか？", "Do you have a reservation?"),
      options: [
        option("はい、予約しています。", "Yes, I have a reservation.", "お名前をお願いします。", "May I have your name?", "reserved"),
        option("いいえ、予約していません。", "No, I don't have a reservation.", "空室を確認いたします。", "I'll check our available rooms.", "walk-in"),
      ],
    },
    steps: [
      { type: "input", staff: line("お名前をお願いします。", "May I have your name?"), answer: "田中です。", accepted: ["田中です", "たなかです"], reply: line("田中様ですね。", "Mr. or Ms. Tanaka, certainly."), meaning: "My name is Tanaka." },
      { type: "build", staff: line("ほかにご希望はございますか？", "Do you have any other requests?"), tokens: ["いただけますか", "荷物を", "預かって"], answer: "荷物を預かっていただけますか？", reply: line("はい、お預かりいたします。", "Yes, we can store it for you."), meaning: "Could you store my luggage?" },
    ],
  },
  station: {
    name: "青葉駅",
    branch: {
      prompt: line("どちらまで行かれますか？", "Where are you traveling to?"),
      options: [
        option("渋谷まで行きたいです。", "I'd like to go to Shibuya.", "二番線からお乗りください。", "Please board from platform two.", "shibuya"),
        option("新宿まで行きたいです。", "I'd like to go to Shinjuku.", "三番線からお乗りください。", "Please board from platform three.", "shinjuku"),
      ],
    },
    steps: [
      { type: "choice", staff: line("切符は何枚ですか？", "How many tickets would you like?"), options: [line("一枚お願いします。", "One ticket, please."), line("砂糖は要りません。", "I don't need sugar."), line("服を探しています。", "I'm looking for clothes.")], correct: 0, reply: line("一枚ですね。", "One ticket, certainly."), meaning: "One ticket, please." },
      { type: "input", staff: line("ほかにご質問はありますか？", "Do you have any other questions?"), answer: "渋谷までいくらですか？", accepted: ["渋谷までいくらですか"], reply: line("二百円です。", "It is 200 yen."), meaning: "How much is it to Shibuya?" },
    ],
  },
};
