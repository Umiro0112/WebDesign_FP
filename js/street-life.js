import {createTrafficSimulation,createPedestrian,pedestrianRoutes,VEHICLE_SIZE} from './street-traffic.js?v=neighbors-88';
const carMarkup='<svg viewBox="0 0 32 58" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="17" cy="32" rx="15" ry="25" fill="#334638" opacity=".16"/><g fill="#39483f"><rect x="0" y="10" width="5" height="10" rx="2"/><rect x="27" y="10" width="5" height="10" rx="2"/><rect x="0" y="39" width="5" height="10" rx="2"/><rect x="27" y="39" width="5" height="10" rx="2"/></g><rect x="3" y="2" width="26" height="53" rx="8" fill="var(--car-color)" stroke="#48574d" stroke-width="1.5"/><path d="M7 14h18l-2 10H9Z" fill="#d0e0d9" stroke="#52695f"/><rect x="8" y="25" width="16" height="14" rx="3" fill="var(--car-color)" stroke="#ffffff55"/><path d="M9 41h14l2 7H7Z" fill="#9db6af" stroke="#52695f"/><path d="M6 7h5m10 0h5" stroke="#f4e6af" stroke-width="3"/><path d="M6 51h5m10 0h5" stroke="#a85e50" stroke-width="3"/></svg>';
export function initializeStreetLife(map){
  const traffic=createTrafficSimulation(),layer=document.createElement('div');layer.className='street-traffic';layer.setAttribute('aria-hidden','true');map.append(layer);layer.style.setProperty('--street-car-width',VEHICLE_SIZE.width+'px');layer.style.setProperty('--street-car-length',VEHICLE_SIZE.length+'px');
  const people=[...map.querySelectorAll('[data-passerby-id]')].map(element=>({element,route:pedestrianRoutes[element.dataset.passerbyId]})).filter(p=>p.route);
  const signals=[...map.querySelectorAll('[data-traffic-axis]')];let lastPhase='';
  function reset(){traffic.reset();layer.replaceChildren();people.forEach(person=>{person.walk=createPedestrian(person.route);person.element.style.left=person.route[0].x+'px';person.element.style.top=person.route[0].y+'px';person.element.classList.remove('is-walking');});lastPhase='';renderSignals(traffic.snapshot());}
  function renderSignals(state){
    const phase=state.signals.vertical+state.signals.horizontal;if(phase===lastPhase)return;lastPhase=phase;
    for(const element of signals){const light=state.signals[element.dataset.trafficAxis];element.dataset.light=light;for(const color of ['red','amber','green'])element.style.setProperty('--signal-'+color,color===light?'1':'0');}
    layer.dataset.phase=state.signals.horizontal==='green'?'horizontal-green':state.signals.vertical==='green'?'vertical-green':state.signals.horizontal==='amber'?'horizontal-amber':state.signals.vertical==='amber'?'vertical-amber':'all-red';
  }
  function update(dt,{player,freezePeople=false,active=true}){
    if(!active){people.forEach(p=>p.element.classList.remove('is-walking'));return;}
    const actors=[player];
    for(const person of people){const p=person.walk.step(dt,player,freezePeople);person.element.style.left=p.x+'px';person.element.style.top=p.y+'px';person.element.classList.toggle('is-walking',p.walking);actors.push({x:p.x+person.element.offsetWidth/2,y:p.y+18});}
    traffic.step(dt,actors);const state=traffic.snapshot();renderSignals(state);layer.dataset.cycle=String(Math.floor(state.time));
    const alive=new Set(state.cars.map(c=>String(c.id)));for(const element of layer.children)if(!alive.has(element.dataset.carId))element.remove();
    for(const car of state.cars){let element=layer.querySelector(`[data-car-id="${car.id}"]`);if(!element){element=document.createElement('div');element.className='street-car';element.dataset.carId=String(car.id);element.innerHTML=carMarkup;element.style.setProperty('--car-color',['#7c99a4','#b88d70','#b2b496','#859387'][car.id%4]);layer.append(element);}element.style.left=car.x+'px';element.style.top=car.y+'px';element.style.transform=`translate(-50%,-50%) rotate(${car.angle}deg)`;element.dataset.carRoute=car.route;element.dataset.waiting=car.waiting;}
  }
  reset();return {update,reset};
}
