import {WORLD,verticalRoads,horizontalRoads} from './world-layout.js?v=tasks-64';
// Visual dimensions also determine yielding, following distance and stop lines.
export const VEHICLE_SIZE={width:54,length:112};
const halfCar=VEHICLE_SIZE.length/2;
// One simulation clock controls both visible signals and vehicle decisions.
export function trafficSignals(seconds){
  const t=((seconds%26)+26)%26;
  return {vertical:t<9?'green':t<11?'amber':'red',horizontal:t>=13&&t<22?'green':t>=22&&t<24?'amber':'red'};
}
const crossing=(id,boundary)=>({id,entry:boundary-halfCar-74,exit:boundary+120+halfCar+74});
const junctionId=(x,y)=>`junction-${x}-${y}`;
export const trafficRoutes=[
  {id:'west',axis:'horizontal',x:WORLD.width+70,y:horizontalRoads[1]+30,dx:-1,dy:0,length:WORLD.width+140,angle:-90,junctions:[...verticalRoads].reverse().map(x=>crossing(junctionId(x,horizontalRoads[1]),WORLD.width+70-x-120))},
  {id:'south',axis:'vertical',x:verticalRoads[1]+90,y:-70,dx:0,dy:1,length:WORLD.height+140,angle:180,junctions:horizontalRoads.map(y=>crossing(junctionId(verticalRoads[1],y),y+70))},
  {id:'east',axis:'horizontal',x:-70,y:horizontalRoads[0]+90,dx:1,dy:0,length:WORLD.width+140,angle:90,junctions:verticalRoads.map(x=>crossing(junctionId(x,horizontalRoads[0]),x+70))},
  {id:'north',axis:'vertical',x:verticalRoads[0]+30,y:WORLD.height+70,dx:0,dy:-1,length:WORLD.height+140,angle:0,junctions:[...horizontalRoads].reverse().map(y=>crossing(junctionId(verticalRoads[0],y),WORLD.height+70-y-120))},
];
const point=car=>({x:car.route.x+car.route.dx*car.s,y:car.route.y+car.route.dy*car.s});
export function createTrafficSimulation(){
  let time=0,nextSpawn=2,serial=0,cars=[];
  function reset(){time=0;nextSpawn=2;serial=0;cars=[];}
  function step(seconds,actors=[]){
    let left=Math.max(0,Number.isFinite(seconds)?seconds:0);
    while(left>.000001){
      const dt=Math.min(left,.04);left-=dt;time+=dt;
      if(time>=nextSpawn){
        if(cars.length<2){const route=trafficRoutes[serial%trafficRoutes.length];if(!cars.some(c=>c.route===route&&c.s<VEHICLE_SIZE.length+38)){cars.push({id:++serial,route,s:0,speed:0,waiting:'',committed:null});}}
        nextSpawn=time+20+(serial%3)*4;
      }
      const signals=trafficSignals(time);
      for(const car of cars){
        const route=car.route;let clearance=Infinity,reason='';
        const limit=(distance,why)=>{if(distance<clearance){clearance=Math.max(0,distance);reason=why;}};
        for(const junction of route.junctions){
          if(car.committed===junction.id&&car.s>=junction.exit)car.committed=null;
          if(car.s>junction.entry+.001)continue;
          const occupied=cars.some(other=>other!==car&&other.route.axis!==route.axis&&other.committed===junction.id);
          if(signals[route.axis]!=='green')limit(junction.entry-car.s,'signal');
          else if(occupied)limit(junction.entry-car.s,'junction');
        }
        for(const actor of actors){
          const ax=actor.x-route.x,ay=actor.y-route.y;
          const along=ax*route.dx+ay*route.dy,lateral=Math.abs(ax*route.dy-ay*route.dx);
          if(lateral<VEHICLE_SIZE.width/2+27&&along>=car.s-halfCar)limit(along-car.s-halfCar-24,'pedestrian');
        }
        for(const other of cars)if(other!==car&&other.route===route&&other.s>car.s)limit(other.s-car.s-VEHICLE_SIZE.length-28,'car');
        const desired=Math.min(105,Math.sqrt(2*220*clearance));
        car.speed=desired<car.speed?Math.max(desired,car.speed-220*dt):Math.min(desired,car.speed+150*dt);
        const previous=car.s;car.s+=Math.min(car.speed*dt,clearance);
        if(clearance<=.02)car.speed=0;
        car.waiting=clearance<1?reason:'';
        for(const junction of route.junctions)if(previous<=junction.entry+.001&&car.s>junction.entry+.001)car.committed=junction.id;
      }
      cars=cars.filter(car=>car.s<=car.route.length);
    }
  }
  return {step,reset,snapshot:()=>({time,signals:trafficSignals(time),cars:cars.map(car=>({...point(car),id:car.id,route:car.route.id,axis:car.route.axis,angle:car.route.angle,s:car.s,speed:car.speed,waiting:car.waiting,committed:car.committed}))})};
}

export const pedestrianRoutes={guide:[{x:1150,y:1365},{x:1730,y:1365}],resident:[{x:2400,y:1365},{x:2880,y:1365}]};
export function createPedestrian(route){
  let x=route[0].x,y=route[0].y,index=1,direction=1,wait=2,near=false;
  return {step(dt,player,freeze=false){
    const distance=Math.hypot(player.x-x,player.y-y);near=distance<(near?135:105);
    if(freeze||near)return {x,y,walking:false};
    if(wait>0){wait=Math.max(0,wait-dt);return {x,y,walking:false};}
    const target=route[index],dx=target.x-x,dy=target.y-y,length=Math.hypot(dx,dy),travel=Math.min(length,27*dt);
    if(length){x+=dx/length*travel;y+=dy/length*travel;}
    if(travel>=length){if(index===route.length-1)direction=-1;else if(index===0)direction=1;index+=direction;wait=3;}
    return {x,y,walking:travel>0};
  }};
}
