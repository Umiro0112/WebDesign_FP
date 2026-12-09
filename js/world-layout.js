// One spatial plan for every language. Area: 9,000,000, exactly twice the old map.
export const WORLD={width:4000,height:2250,start:{x:2120,y:1370},roadWidth:120};
export const verticalRoads=[940,2180,3180],horizontalRoads=[650,1450];
export const buildingLayout=[
  ['restaurant',80,190,520,348],['market',1190,250,546,273],['bookstore',2450,150,286,429],
  ['pharmacy',260,950,546,273],['cafe',1500,950,293,390],['karaoke',3370,880,299,449],
  ['shopping-mall',2360,1740,624,312],['hotel',1180,1670,312,468],['station',3340,1840,611,261],
].map(([id,x,y,width,height])=>({id,x,y,width,height}));
export const residentialBuildings=[
  [670,150,210,360],[1830,200,240,380],[3380,150,240,400],[3700,280,220,270],
  [60,850,150,330],[1180,850,230,470],[2730,890,280,430],[3750,850,170,460],
  [460,1750,330,340],[1680,1740,390,370],
].map(([x,y,width,height],i)=>({id:'residence-'+i,x,y,width,height}));
export const furniture={
  pole:[[860,80],[2100,80],[3100,80],[860,1750],[3100,1750]],
  lamp:[[1085,560],[2325,560],[3325,560],[1085,1340],[2325,1340],[3325,1340],[1085,2120],[2325,2130],[3325,2130],[870,600],[2100,610],[3100,610]],
  signal:verticalRoads.flatMap(x=>horizontalRoads.flatMap(y=>[[x-27,y-10],[x+147,y+151,-9]])),
  bench:[[1140,1390],[1970,620],[2790,1385],[3070,1700],[3510,1710]],
  planter:[[850,1290],[1450,1630],[2150,2050],[3050,2100],[3860,1730],[300,630]],
  bin:[[2025,620],[1195,1400],[3120,1700],[3565,1720],[3890,1780]],
  bike:[[3060,1640],[3330,1740]],
  vending:[[640,600],[1790,595],[2810,620],[1840,1390],[3070,2030],[3770,1770]],
  shelter:[[3490,1660]],fountain:[[2710,1630]],
  tree:[[80,600],[870,580],[1130,600],[2100,600],[2400,620],[3110,600],[3900,620],[80,1360],[880,1350],[1450,1370],[2080,1390],[2350,1380],[3090,1350],[3370,1400],[3910,1390],[80,2150],[860,2110],[1570,2100],[3030,2170],[3950,2160]],
};
export const furnitureFootprints={pole:[-7,-11,14,20],lamp:[-9,-11,18,20],signal:[-8,-12,16,21],bench:[-47,-28,94,41],planter:[-38,-44,76,60],bin:[-16,-40,32,45],bike:[-48,-47,96,58],vending:[-29,-98,58,98],shelter:[-90,-96,180,96],fountain:[-45,-45,90,90],tree:[-16,-18,32,32]};
export function worldObstacles(){return [...buildingLayout,...residentialBuildings,...Object.entries(furniture).flatMap(([id,points])=>points.map(([x,y])=>{const [dx,dy,width,height]=furnitureFootprints[id];return {id,x:x+dx,y:y+dy,width,height};}))];}
