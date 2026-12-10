import {marketProducts,marketFixtures} from './market-data.js?v=pause-18';
// IDs, prices and nourishment stay stable so existing bags and trip budgets work.
const stock={
 Spanish:`Patatas fritas|Potato chips|bag|🥔
Galletas María|María biscuits|box|🍪
Gominolas de fruta|Fruit gummies|bag|🍬
Chocolate con leche|Milk chocolate|chocolate|🍫
Bocadillo de jamón|Cured ham baguette sandwich|sandwich|🥖
Sándwich mixto|Ham and cheese sandwich|sandwich|🥪
Tortilla preparada con ensalada|Ready-made potato omelette with salad|bento|🍱
Pan de leche|Soft milk bread roll|bread|🍞
Pasta al pesto|Ready-to-heat pasta with pesto|bento|🍝
Crema de verduras|Instant vegetable soup|carton|🥣
Lentejas guisadas|Ready-to-heat lentil stew|box|🥣
Arroz con pollo|Ready-to-heat chicken and rice|bento|🍚
Agua mineral|Mineral water|bottle|💧
Café con leche frío|Chilled coffee with milk|carton|☕
Zumo de naranja|Orange juice|carton|🧃
Refresco de limón|Lemon soda|can|🥤
Helado de vainilla|Vanilla ice cream|cup|🍨
Polo de frutas|Fruit ice pop|ice|🍧
Pañuelos de bolsillo|Pocket tissues|box|🧻
Cepillo de dientes|Toothbrush|brush|🪥
Paraguas plegable|Folding umbrella|umbrella|☂️`,
 French:`Chips à la moutarde|Mustard-flavored potato chips|bag|🥔
Petits-beurre|Butter biscuits|box|🍪
Pâtes de fruits|Fruit jellies|box|🍬
Chocolat au lait|Milk chocolate|chocolate|🍫
Sandwich jambon-beurre|Ham and butter baguette sandwich|sandwich|🥖
Croque-monsieur à réchauffer|Ready-to-heat ham and cheese toast|sandwich|🥪
Poulet et riz cuisinés|Ready-made chicken and rice|bento|🍱
Pain au chocolat|Chocolate-filled pastry|bread|🥐
Pâtes bolognaises|Ready-to-heat pasta with meat sauce|bento|🍝
Soupe de légumes|Instant vegetable soup|carton|🥣
Cassoulet en conserve|Canned bean and meat stew|can|🥣
Couscous aux légumes|Ready-to-heat vegetable couscous|bento|🍲
Eau minérale|Mineral water|bottle|💧
Café au lait frais|Chilled coffee with milk|carton|☕
Jus d’orange|Orange juice|carton|🧃
Limonade|French lemon soda|bottle|🥤
Glace à la vanille|Vanilla ice cream|cup|🍨
Sorbet en bâtonnet|Fruit sorbet ice pop|ice|🍧
Mouchoirs de poche|Pocket tissues|box|🧻
Brosse à dents|Toothbrush|brush|🪥
Parapluie pliant|Folding umbrella|umbrella|☂️`,
 German:`Paprikachips|Paprika-flavored potato chips|bag|🥔
Butterkekse|Butter biscuits|box|🍪
Gummibärchen|Gummy bears|bag|🍬
Vollmilchschokolade|Milk chocolate|chocolate|🍫
Belegtes Brötchen|Bread roll with ham and salad|sandwich|🥖
Käsesandwich|Cheese sandwich|sandwich|🥪
Frikadellen mit Kartoffeln|Ready-made meat patties with potatoes|bento|🍱
Laugenstange|Soft pretzel stick|bread|🥨
Nudeltopf|Instant noodle pot|cup|🍜
Tomatensuppe|Instant tomato soup|bag|🥣
Linseneintopf|Ready-to-heat lentil stew|can|🥣
Kartoffelpüree mit Gemüse|Instant mashed potatoes with vegetables|box|🥔
Mineralwasser|Mineral water|bottle|💧
Eiskaffee|Chilled coffee with milk|carton|☕
Orangensaft|Orange juice|carton|🧃
Apfelschorle|Apple juice spritzer|bottle|🥤
Vanilleeis|Vanilla ice cream|cup|🍨
Fruchtwassereis|Fruit ice pop|ice|🍧
Taschentücher|Pocket tissues|box|🧻
Zahnbürste|Toothbrush|brush|🪥
Taschenregenschirm|Folding umbrella|umbrella|☂️`,
 Chinese:`原味薯片|Salted potato chips|bag|🥔
苏打饼干|Soda crackers|box|🍪
水果软糖|Fruit gummies|bag|🍬
牛奶巧克力|Milk chocolate|chocolate|🍫
鲜肉包|Steamed pork buns|bread|🥟
鸡蛋三明治|Egg sandwich|sandwich|🥪
卤鸡腿饭|Ready-made soy-braised chicken and rice|bento|🍱
袋装小面包|Packaged soft bread rolls|bread|🍞
红烧牛肉方便面|Instant braised beef-flavored noodles|cup|🍜
即食紫菜蛋花汤|Instant seaweed and egg soup|bag|🥣
即食盖浇饭|Ready-to-heat rice meal|bento|🍚
方便酸辣粉|Instant hot and sour glass noodles|cup|🍜
瓶装茉莉花茶|Bottled jasmine tea|bottle|🍵
瓶装拿铁|Bottled latte|bottle|☕
橙汁|Orange juice|carton|🧃
橘子汽水|Orange soda|bottle|🥤
香草冰淇淋|Vanilla ice cream|cup|🍨
水果冰棒|Fruit ice pop|ice|🍧
便携纸巾|Pocket tissues|box|🧻
旅行牙刷|Travel toothbrush|brush|🪥
折叠雨伞|Folding umbrella|umbrella|☂️`
};
const labels={Spanish:['Aperitivos y dulces','Bocadillos y pan','Comidas preparadas','Bebidas','Helados y aseo'],French:['Biscuits et confiseries','Sandwichs et viennoiseries','Plats préparés','Boissons','Glaces et hygiène'],German:['Knabbereien und Süßes','Belegte Brote und Gebäck','Fertiggerichte','Getränke','Eis und Drogerie'],Chinese:['零食糖果','鲜食与面包','速食食品','冷藏饮品','冰品与日用品']};
const briefs={Spanish:['Un aperitivo para llevar.','Comida lista para llevar.','Sigue las instrucciones del envase para prepararlo.','Bebida lista para tomar.','Mantener congelado.','Un artículo práctico para el viaje.'],French:['Un encas à emporter.','Un repas ou une viennoiserie à emporter.','Suivez les instructions sur l’emballage pour le préparer.','Boisson prête à boire.','À conserver au congélateur.','Un article pratique pour le voyage.'],German:['Ein Snack für unterwegs.','Eine Mahlzeit oder ein Gebäck zum Mitnehmen.','Bitte nach Packungsanleitung zubereiten.','Trinkfertiges Getränk.','Tiefgekühlt aufbewahren.','Ein praktischer Artikel für die Reise.'],Chinese:['便携小零食。','当天鲜食或袋装面包。','请按包装说明加热或冲泡。','开盖即饮。','请冷冻保存。','方便出门携带的日用品。']};
const rows=Object.fromEntries(Object.entries(stock).map(([language,text])=>[language,text.split('\n').map(line=>line.split('|'))]));
const cache=new Map();
export function marketFor(language='Japanese'){
 if(!rows[language])return {products:marketProducts,fixtures:marketFixtures};
 if(cache.has(language))return cache.get(language);
 const products=marketProducts.map((item,index)=>{
  const [ja,en,pack,icon]=rows[language][index],category= index<4?0:index<8?1:index<12?2:index<16?3:index<18?4:5;
  return {...item,ja,en,package:pack,icon,description:briefs[language][category],descriptionEn:en+'.'};
 });
 const result={products,fixtures:marketFixtures.map((fixture,i)=>({...fixture,label:labels[language][i]}))};cache.set(language,result);return result;
}
export function marketProductById(id,language='Japanese'){return marketFor(language).products.find(p=>p.id===id);}
export function registerMarketTranslations(register){
 const languages=Object.keys(rows);
 marketProducts.forEach((item,i)=>{const names=languages.map(l=>marketFor(l).products[i].ja);register(item.ja,names);register(item.en,names);register(item.description,languages.map(l=>marketFor(l).products[i].description));});
 marketFixtures.forEach((f,i)=>register(f.label,languages.map(l=>labels[l][i])));
}
