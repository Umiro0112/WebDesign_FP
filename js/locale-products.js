import {registerMarketTranslations} from './market-regions.js?v=neighbors-88';
import {registerRestaurantTranslations} from './restaurant-regions.js?v=neighbors-88';
import {restaurantMenu} from './restaurant-menu.js?v=pause-18';
import {marketProducts} from './market-data.js?v=pause-18';
import {venueProducts} from './venue-data.js?v=pause-18';
import {mallProducts} from './mall-data.js?v=pause-18';
import {travelItems,travelItemNames} from './travel-items.js?v=stay-36';
const names=String.raw`
shoyu-ramen|Ramen de soja|Ramen à la sauce soja|Ramen mit Sojasauce|酱油拉面
miso-ramen|Ramen de miso|Ramen au miso|Miso-Ramen|味噌拉面
tonkotsu-ramen|Ramen de caldo de cerdo|Ramen au bouillon de porc|Ramen mit Schweinebrühe|豚骨拉面
spicy-ramen|Ramen de miso picante|Ramen au miso épicé|Scharfe Miso-Ramen|辣味噌拉面
gyoza|Gyozas a la plancha|Gyozas grillés|Gebratene Gyoza|煎饺
edamame|Edamame|Edamame|Edamame|毛豆
karaage|Pollo frito|Poulet frit|Knuspriges Hähnchen|炸鸡块
takoyaki|Takoyaki|Takoyaki|Takoyaki|章鱼小丸子
yakitori|Brochetas de pollo|Brochettes de poulet|Hähnchenspieße|鸡肉串拼盘
fried-rice|Arroz frito|Riz sauté|Gebratener Reis|炒饭
grilled-mackerel|Caballa a la parrilla|Maquereau grillé|Gegrillte Makrele|盐烤鲭鱼
oolong-tea|Té oolong|Thé oolong|Oolong-Tee|乌龙茶
cola|Cola|Cola|Cola|可乐
draft-beer|Cerveza de barril|Bière pression|Bier vom Fass|生啤
highball|Whisky con soda|Whisky-soda|Whisky mit Soda|威士忌苏打
sea-salt-chips|Patatas fritas con sal|Chips nature|Gesalzene Kartoffelchips|原味薯片
butter-cookies|Galletas de mantequilla|Biscuits au beurre|Butterkekse|黄油饼干
fruit-candy|Caramelos de fruta|Bonbons aux fruits|Fruchtbonbons|水果糖
milk-chocolate|Chocolate con leche|Chocolat au lait|Milchschokolade|牛奶巧克力
salmon-onigiri|Onigiri de salmón|Onigiri au saumon|Onigiri mit Lachs|三文鱼饭团
egg-sandwich|Sándwich de huevo|Sandwich aux œufs|Eiersandwich|鸡蛋三明治
karaage-bento|Bento de pollo frito|Bento au poulet frit|Bento mit Hähnchen|炸鸡便当
melon-bread|Pan dulce crujiente|Petit pain sucré|Süßes Knusperbrötchen|酥皮甜面包
shoyu-cup-noodles|Fideos instantáneos de soja|Nouilles instantanées au soja|Instantnudeln mit Sojasauce|酱油杯面
miso-soup|Sopa de miso instantánea|Soupe miso instantanée|Instant-Misosuppe|速食味噌汤
curry-rice|Curry listo para calentar|Curry à réchauffer|Curry zum Aufwärmen|即食咖喱
instant-yakisoba|Fideos salteados instantáneos|Nouilles sautées instantanées|Instant-Bratnudeln|速食炒面
green-tea|Té verde|Thé vert|Grüner Tee|绿茶
canned-coffee|Café en lata|Café en canette|Dosenkaffee|罐装咖啡
orange-juice|Zumo de naranja|Jus d’orange|Orangensaft|橙汁
ramune-soda|Refresco de limón|Soda au citron|Zitronenlimonade|柠檬汽水
vanilla-ice-cream|Helado de vainilla|Glace à la vanille|Vanilleeis|香草冰淇淋
ice-pop|Polo de fruta|Glace aux fruits|Fruchteis am Stiel|水果冰棒
pocket-tissues|Pañuelos de bolsillo|Mouchoirs de poche|Taschentücher|便携纸巾
toothbrush|Cepillo de dientes|Brosse à dents|Zahnbürste|牙刷
umbrella|Paraguas transparente|Parapluie transparent|Transparenter Regenschirm|透明雨伞
cafe-latte|Café con leche|Café au lait|Milchkaffee|拿铁
iced-coffee|Café con hielo|Café glacé|Eiskaffee ohne Eiscreme|冰美式
cheesecake|Tarta de queso|Cheesecake|Käsekuchen|芝士蛋糕
mystery-novel|Novela de misterio|Roman policier|Kriminalroman|推理小说
short-stories|Relatos cortos|Recueil de nouvelles|Kurzgeschichten|短篇小说集
graphic-novel|Novela gráfica|Roman graphique|Graphic Novel|图像小说
tokyo-guide|Guía de Madrid|Guide de Paris|Berlin-Reiseführer|北京旅行指南
japanese-design|Diseño local|Design local|Regionales Design|本地设计
travel-phrases|Español para viajar|Français en voyage|Deutsch auf Reisen|旅行汉语
travel-essay|Relatos de viaje|Récits de voyage|Reiseerzählungen|旅行随笔
railway-guide|Paseos en tren|Balades en train|Ausflüge mit der Bahn|坐火车逛城市
street-photo|Rincones de la ciudad|La ville en photos|Stadtfotografie|街角摄影集
illustration-book|Ilustraciones de las estaciones|Illustrations des saisons|Bilder der Jahreszeiten|四季插画集
easy-japanese|Español cotidiano|Le français au quotidien|Einfaches Alltagsdeutsch|日常汉语
japanese-dictionary|Diccionario de bolsillo|Dictionnaire de poche|Taschenwörterbuch|袖珍汉语词典
pharmacy-head-0|Alivio del dolor de cabeza|Contre les maux de tête|Mittel gegen Kopfschmerzen|头痛用药
pharmacy-head-1|Analgésico|Antalgique|Schmerzmittel|止痛药
pharmacy-head-2|Parche refrescante|Compresse rafraîchissante|Kühlkompresse|降温贴
pharmacy-cold-0|Alivio del resfriado|Contre les symptômes du rhume|Mittel gegen Erkältungsbeschwerden|感冒用药
pharmacy-cold-1|Pastillas para la garganta|Pastilles pour la gorge|Halsbonbons|润喉糖
pharmacy-cold-2|Spray para la garganta|Spray pour la gorge|Halsspray|咽喉喷雾
pharmacy-stomach-0|Cuidado digestivo|Confort digestif|Mittel für die Verdauung|肠胃用药
pharmacy-stomach-1|Producto para la flora intestinal|Pour la flore intestinale|Mittel für die Darmflora|肠道调理用品
pharmacy-stomach-2|Alivio de molestias estomacales|Contre les gênes de l’estomac|Mittel bei Magenbeschwerden|胃部不适用药
pharmacy-allergy-0|Alivio de la alergia|Contre les symptômes d’allergie|Mittel bei Allergiebeschwerden|过敏用药
pharmacy-allergy-1|Spray nasal|Spray nasal|Nasenspray|鼻腔喷雾
pharmacy-allergy-2|Pañuelos suaves|Mouchoirs doux|Weiche Taschentücher|柔软纸巾
pharmacy-eyes-0|Gotas para los ojos|Gouttes pour les yeux|Augentropfen|眼药水
pharmacy-eyes-1|Lágrimas artificiales|Larmes artificielles|Künstliche Tränen|人工泪液
pharmacy-eyes-2|Antifaz térmico|Masque chauffant pour les yeux|Wärmende Augenmaske|热敷眼罩
pharmacy-skin-0|Alivio del picor|Contre les démangeaisons|Mittel gegen Juckreiz|止痒用品
pharmacy-skin-1|Cuidado de picaduras|Soin des piqûres d’insectes|Pflege bei Insektenstichen|蚊虫叮咬护理
pharmacy-skin-2|Crema hidratante|Crème hydratante|Feuchtigkeitscreme|保湿霜
mall-linen-shirt|Camisa de lino|Chemise en lin|Leinenhemd|亚麻衬衫
mall-light-jacket|Chaqueta ligera|Veste légère|Leichte Jacke|薄外套
mall-sneakers|Zapatillas de lona|Baskets en toile|Leichte Stoffschuhe|帆布运动鞋
mall-furoshiki|Tela reutilizable para envolver|Tissu d’emballage réutilisable|Wiederverwendbares Wickeltuch|环保包袱布
mall-teacup|Taza artesanal|Tasse artisanale|Handgefertigte Tasse|手工茶杯
mall-postcards|Juego de postales|Lot de cartes postales|Postkartenset|明信片套装
mall-tote|Bolsa de lona|Sac en toile|Stofftasche|帆布袋
mall-umbrella|Paraguas plegable|Parapluie pliant|Taschenschirm|折叠伞
mall-hand-towel|Toalla pequeña|Petite serviette|Kleines Handtuch|棉质手帕
`;
const descriptions={
  food:['Comida lista para llevar. Consulta los ingredientes en el envase.','Aliment à emporter. Consultez les ingrédients sur l’emballage.','Lebensmittel zum Mitnehmen. Zutaten stehen auf der Verpackung.','便携食品，配料与过敏原信息请查看包装。'],
  drink:['Bebida lista para tomar.','Boisson prête à consommer.','Trinkfertiges Getränk.','即饮饮品。'],
  fiction:['Una lectura para disfrutar con calma.','Une lecture pour prendre son temps.','Lesestoff für eine ruhige Pause.','适合闲暇时慢慢阅读。'],
  travel:['Una guía para explorar la ciudad y moverse por ella.','Un guide pour découvrir la ville et s’y déplacer.','Ein Begleiter zum Erkunden der Stadt.','了解城市与出行路线的旅行读物。'],
  design:['Imágenes e ideas de arte y diseño.','Images et idées autour de l’art et du design.','Bilder und Ideen zu Kunst und Gestaltung.','关于艺术、摄影和设计的图文读物。'],
  language:['Palabras y ejemplos para conversaciones cotidianas.','Du vocabulaire et des exemples pour parler au quotidien.','Wörter und Beispiele für Gespräche im Alltag.','用例句学习日常交流表达。'],
  medicine:['Describe tus síntomas al farmacéutico y consulta las instrucciones.','Décrivez vos symptômes au pharmacien et consultez la notice.','Beschreiben Sie Ihre Beschwerden in der Apotheke und lesen Sie die Hinweise.','请向药师说明症状，并查看使用说明。'],
  daily:['Un artículo práctico para el viaje.','Un article pratique pour le voyage.','Ein praktischer Gegenstand für unterwegs.','方便旅行时使用的日用品。'],
  fashion:['Puedes consultar la talla y probarlo antes de comprar.','Vous pouvez vérifier la taille et essayer avant d’acheter.','Sie können die Größe prüfen und vor dem Kauf anprobieren.','可以询问尺码，试穿后再决定。'],
  gifts:['Un recuerdo para regalar o llevar a casa.','Un souvenir à offrir ou à rapporter.','Ein Andenken zum Verschenken oder Mitnehmen.','适合送人或留作旅行纪念。']
};
export function registerProducts(register){
  const table=new Map(names.trim().split('\n').map(row=>{const [id,...values]=row.split('|');return[id,values];}));
  for(const [id,labels]of Object.entries(travelItemNames))table.set(id,labels);
  for(const item of [...restaurantMenu,...marketProducts,...venueProducts,...mallProducts,...travelItems]){
    const labels=table.get(item.id);if(!labels)continue;register(item.ja,labels);if(item.en)register(item.en,labels);
    const category=item.id.startsWith('pharmacy-')?'medicine':item.venue==='bookstore'?item.zone:item.store==='fashion'?'fashion':item.store==='gifts'?'gifts':item.type==='drink'?'drink':item.type==='food'?'food':'daily';
    const desc=labels.map((label,i)=>`${label}. ${(descriptions[category]||descriptions.daily)[i]}`);
    const brief=category==='medicine'?['Consulta en farmacia','Conseil en pharmacie','In der Apotheke nachfragen','请咨询药师']:category==='food'?['Listo para llevar','À emporter','Für unterwegs','便携食品']:category==='drink'?['Listo para tomar','Prêt à boire','Trinkfertig','即饮饮品']:descriptions[category]||descriptions.daily;
    if(item.description)register(item.description,brief);if(item.descriptionEn)register(item.descriptionEn,desc);
  }
  registerRestaurantTranslations(register);
  registerMarketTranslations(register);
}
