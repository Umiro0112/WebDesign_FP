import {restaurantMenu,menuCategories} from './restaurant-menu.js?v=pause-18';
// Preserve stable item IDs, prices and meal effects; each locale has its own food.
const rows={
 Spanish:{name:'Casa del Barrio',categories:['Platos principales','Tapas','Especialidades','Refrescos','Vinos y cervezas'],items:[
 ['Paella de pollo','Chicken paella','paella','rice'],['Pollo al ajillo','Garlic chicken','pollo|pollo al ajo','roast'],['Merluza a la plancha','Grilled hake','merluza|pescado','fish'],['Albóndigas en salsa','Meatballs in tomato sauce','albondigas','balls'],
 ['Croquetas de jamón','Ham croquettes','croquetas','balls'],['Aceitunas aliñadas','Marinated olives','aceitunas','greens'],['Patatas bravas','Potatoes with spicy sauce','bravas|patatas','cubes'],['Tortilla de patatas','Spanish potato omelette','tortilla','pie'],
 ['Pinchos de pollo','Chicken skewers','pinchos|brochetas','skewers'],['Arroz con verduras','Vegetable rice','arroz|arroz de verduras','rice'],['Calamares a la plancha','Grilled squid','calamares','fish'],
 ['Agua mineral','Mineral water','agua','water'],['Refresco de cola','Cola','cola|coca cola','cola'],['Cerveza de barril','Draft beer','cerveza|caña','beer'],['Vino tinto de la casa','House red wine','vino|vino tinto','wine']]},
 French:{name:'Bistrot des Amis',categories:['Plats','Entrées','À la carte','Boissons fraîches','Vins et bières'],items:[
 ['Bœuf bourguignon','Beef stew in red wine','boeuf|bourguignon','stew'],['Poulet rôti','Roast chicken','poulet','roast'],['Filet de truite','Trout fillet','truite|poisson','fish'],['Steak-frites','Steak and fries','steak|steak frites','steak'],
 ['Soupe à l’oignon','French onion soup','soupe|soupe a l oignon','soup'],['Salade verte','Green salad','salade','greens'],['Œufs mayonnaise','Eggs with mayonnaise','oeufs|oeufs mayo','eggs'],['Quiche lorraine','Bacon and egg tart','quiche','pie'],
 ['Saucisse-purée','Sausage with mashed potatoes','saucisse|saucisse puree','sausage'],['Ratatouille','Provençal vegetable stew','ratatouille','stew'],['Croque-monsieur','Toasted ham and cheese sandwich','croque|croque monsieur','toast'],
 ['Eau minérale','Mineral water','eau','water'],['Cola','Cola','coca|coca cola','cola'],['Bière pression','Draft beer','biere|demi','beer'],['Vin rouge de la maison','House red wine','vin|vin rouge','wine']]},
 German:{name:'Gasthaus zur Linde',categories:['Hauptgerichte','Vorspeisen','Hausmannskost','Alkoholfreie Getränke','Bier und Wein'],items:[
 ['Schnitzel mit Kartoffelsalat','Breaded pork cutlet with potato salad','schnitzel','steak'],['Schweinebraten','Roast pork','braten','roast'],['Gebratenes Zanderfilet','Pan-fried pike-perch fillet','zander|zanderfilet|fisch','fish'],['Rindergulasch','Beef goulash','gulasch','stew'],
 ['Kartoffelsuppe','Potato soup','suppe','soup'],['Gurkensalat','Cucumber salad','salat','greens'],['Brezel mit Butter','Pretzel with butter','brezel|butterbrezel','pretzel'],['Obatzda mit Brot','Bavarian cheese spread with bread','obatzda','toast'],
 ['Bratwurst mit Sauerkraut','Grilled sausage with sauerkraut','bratwurst|wurst','sausage'],['Käsespätzle','Cheese spaetzle','kaesespaetzle|spatzle','pasta'],['Flammkuchen','Thin flatbread with cream, onion and bacon','flammkuchen','pie'],
 ['Apfelschorle','Apple juice spritzer','schorle','water'],['Cola','Cola','coca cola','cola'],['Bier vom Fass','Draft beer','bier|pils','beer'],['Hauswein rot','House red wine','wein|rotwein','wine']]},
 Chinese:{name:'邻里家常菜',categories:['招牌主菜','开胃小菜','家常菜','无酒精饮品','酒水'],items:[
 ['红烧牛肉面','Braised beef noodle soup','牛肉面|红烧牛肉','soup'],['宫保鸡丁','Kung pao chicken','宫保鸡|宫爆鸡丁','cubes'],['鱼香肉丝','Shredded pork in garlic sauce','肉丝','stirfry'],['麻婆豆腐','Mapo tofu','豆腐','cubes'],
 ['锅贴','Pan-fried dumplings','煎饺|饺子','dumplings'],['拍黄瓜','Smashed cucumber salad','黄瓜|凉拌黄瓜','greens'],['炸春卷','Fried spring rolls','春卷','rolls'],['葱油饼','Scallion pancake','葱饼','pie'],
 ['糖醋里脊','Sweet and sour pork','里脊|糖醋肉','cubes'],['蛋炒饭','Egg fried rice','炒饭','rice'],['清蒸鲈鱼','Steamed sea bass','蒸鱼|鲈鱼|清蒸鱼','fish'],
 ['茉莉花茶','Jasmine tea','茉莉茶|花茶|茶','tea'],['可乐','Cola','可口可乐','cola'],['鲜啤酒','Draft beer','啤酒|生啤','beer'],['桂花米酒','Osmanthus rice wine','米酒|桂花酒','wine']]}
};
export const regionalRestaurants=rows;
export function restaurantFor(language='Japanese'){
 const region=rows[language];
 if(!region)return {name:'一番ラーメン',categories:menuCategories,items:restaurantMenu};
 return {name:region.name,categories:menuCategories.map((c,i)=>({...c,ja:region.categories[i]})),items:restaurantMenu.map((item,i)=>{
  const [name,en,aliases,art]=region.items[i];return {...item,ja:name,en,romaji:'',regional:true,art,aliases:aliases.split('|')};
 })};
}
export function registerRestaurantTranslations(register){
 const languages=Object.keys(rows);
 register('一番ラーメン',languages.map(l=>rows[l].name));
 register('RAMEN',languages.map(l=>rows[l].name));
 menuCategories.forEach((c,i)=>register(c.ja,languages.map(l=>rows[l].categories[i])));
 restaurantMenu.forEach((item,i)=>{const labels=languages.map(l=>rows[l].items[i][0]);register(item.ja,labels);register(item.en,labels);});
 register('ラーメンをお願いします。',['Una paella de pollo, por favor.','Un bœuf bourguignon, s’il vous plaît.','Ein Schnitzel mit Kartoffelsalat, bitte.','请给我一碗红烧牛肉面。']);
 register('おすすめは味噌ラーメンです。',['Te recomiendo el pollo al ajillo.','Je vous conseille le poulet rôti.','Ich empfehle Ihnen den Schweinebraten.','推荐您试试宫保鸡丁。']);
}
// Tiny geometric food illustrations, rather than reusing pictures of Japanese food.
export function regionalDishArt(item){
 const shapes={rice:'<ellipse cx="32" cy="33" rx="18" ry="12" fill="#e9c66e"/><path d="M20 28l5 3m10-5l4 3m-15 8l5-2m9 2l5-3" stroke="#568449" stroke-width="3"/>',
 roast:'<ellipse cx="32" cy="32" rx="18" ry="12" fill="#b26c37"/><ellipse cx="27" cy="29" rx="9" ry="6" fill="#dca35f"/>',
 fish:'<path d="M14 32Q31 12 46 30l7-7v18l-7-7Q31 50 14 32" fill="#d6b27e"/><circle cx="19" cy="30" r="2" fill="#4c4a36"/>',
 stew:'<ellipse cx="32" cy="32" rx="21" ry="15" fill="#985137"/><path d="M20 26h8v8h-8zm14 7h9v8h-9zm2-12h8v8h-8z" fill="#bf8c53"/>',
 balls:'<g fill="#bb8149"><circle cx="23" cy="28" r="8"/><circle cx="39" cy="28" r="8"/><circle cx="31" cy="41" r="8"/></g>',
 greens:'<g fill="#6d9953"><ellipse cx="23" cy="30" rx="9" ry="7"/><ellipse cx="38" cy="27" rx="10" ry="7"/><ellipse cx="32" cy="39" rx="13" ry="7"/></g>',
 cubes:'<g fill="#c6874d"><rect x="17" y="24" width="13" height="12" rx="3"/><rect x="34" y="22" width="13" height="13" rx="3"/><rect x="27" y="37" width="14" height="10" rx="2"/></g><path d="M15 35l34-6" stroke="#a43a2c" stroke-width="3"/>',
 pie:'<path d="M13 43L33 16l20 27z" fill="#d5a552" stroke="#a56c39" stroke-width="3"/><path d="M26 30l5 2m5 5l5-2" stroke="#677e47" stroke-width="3"/>',
 skewers:'<path d="M20 46l23-31m-15 35l24-31" stroke="#886542" stroke-width="2"/><path d="M22 34l13-15m-4 22l13-15" stroke="#bd8142" stroke-width="10"/>',
 steak:'<ellipse cx="27" cy="32" rx="16" ry="12" fill="#9c6043"/><path d="M42 22l5 21m-1-22l5 20m-1-22l5 20" stroke="#e2bb60" stroke-width="4"/>',
 soup:'<ellipse cx="32" cy="32" rx="21" ry="16" fill="#b17b43"/><path d="M17 30q12-12 24 0t-19 10" fill="none" stroke="#ebd4a1" stroke-width="3"/><path d="M22 21l18 19" stroke="#69864d" stroke-width="2"/>',
 eggs:'<ellipse cx="24" cy="31" rx="10" ry="13" fill="#fff5d5"/><ellipse cx="40" cy="35" rx="10" ry="13" fill="#fff5d5"/><circle cx="24" cy="31" r="5" fill="#e8ba4e"/><circle cx="40" cy="35" r="5" fill="#e8ba4e"/>',
 sausage:'<path d="M19 24q-3 23 27 13" fill="none" stroke="#b57846" stroke-width="12"/><path d="M19 24q-3 23 27 13" fill="none" stroke="#d79f65" stroke-width="4"/>',
 toast:'<rect x="15" y="19" width="34" height="28" rx="5" fill="#ba864d"/><rect x="19" y="22" width="26" height="21" rx="3" fill="#ead29b"/><path d="M20 40l24-14" stroke="#dca659" stroke-width="4"/>',
 pretzel:'<path d="M31 46C4 29 18 12 29 26l14 17C63 30 47 11 34 27L21 44z" fill="none" stroke="#b8783e" stroke-width="7"/>',
 pasta:'<path d="M18 27l23 12m-20-4l21-9m-23 15l26-7m-22-13l15 23" stroke="#e5c46c" stroke-width="6"/>',
 dumplings:'<path d="M12 32q9-22 18 0zm20 0q9-22 18 0zM21 46q9-22 18 0z" fill="#e3cb9d" stroke="#ad8a57" stroke-width="2"/>',
 rolls:'<g fill="#cda25b" stroke="#a97e3f" stroke-width="2"><rect x="15" y="19" width="13" height="28" rx="4"/><rect x="34" y="22" width="13" height="28" rx="4"/></g>',
 stirfry:'<path d="M17 24l30 13m-30-3l29-7m-23 16l18-22" stroke="#b97e4b" stroke-width="5"/><path d="M15 30l34 10m-28-19l18 26" stroke="#79904f" stroke-width="3"/>'};
 let food=shapes[item.art]||shapes.rice;
 if(item.type==='drink'){const color={water:'#a9d2db',tea:'#bdad59',cola:'#644437',beer:'#e6b64c',wine:'#883e48'}[item.art]||'#d6b56e';food=`<path d="M20 15h24l-3 34H23z" fill="${color}" stroke="#998976" stroke-width="2"/><path d="M23 20h18" stroke="#fff4ce" stroke-width="4"/>`;}
 return `<svg class="menu-item-art regional-menu-art" viewBox="0 0 64 64" role="img" aria-label="${item.ja}"><ellipse cx="32" cy="35" rx="29" ry="23" fill="#e8dfca"/><ellipse cx="32" cy="32" rx="28" ry="23" fill="#faf3e3" stroke="#b8a68c" stroke-width="2"/>${food}</svg>`;
}
