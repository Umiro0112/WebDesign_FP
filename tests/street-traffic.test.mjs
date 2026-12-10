import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createTrafficSimulation,trafficSignals,trafficRoutes,createPedestrian,pedestrianRoutes,VEHICLE_SIZE} from '../js/street-traffic.js';
for(let t=0;t<104;t+=.1){const s=trafficSignals(t);assert.ok(!(s.horizontal==='green'&&s.vertical==='green'));}
const traffic=createTrafficSimulation();traffic.step(12);
let first=traffic.snapshot().cars[0];assert.equal(first.route,'west');assert.equal(first.waiting,'signal');assert.equal(first.x,3430);assert.equal(first.speed,0);assert.equal(traffic.snapshot().signals.horizontal,'red');
traffic.step(.5);assert.equal(traffic.snapshot().cars[0].x,3430);
traffic.step(2);assert.ok(traffic.snapshot().cars[0].x<3430);assert.equal(traffic.snapshot().signals.horizontal,'green');
// The enlarged westbound car stops before the far-side crossing (x=3357).
assert.ok(first.x-VEHICLE_SIZE.length/2>=3357+16);
assert.ok(VEHICLE_SIZE.width<60,'car fits a single lane');
const hold=createTrafficSimulation(),person={x:3500,y:1480};hold.step(11,[person]);
const held=hold.snapshot().cars.find(c=>c.route==='west');
assert.equal(held.waiting,'pedestrian');assert.ok(held.x-person.x>=VEHICLE_SIZE.length/2+23.99);assert.equal(held.speed,0);
hold.step(4);assert.ok(hold.snapshot().cars.find(c=>c.id===held.id).x<held.x);
const simulation=createTrafficSimulation();let spawns=new Set();
for(let t=0;t<400;t+=.1){
  simulation.step(.1);const state=simulation.snapshot();assert.ok(state.cars.length<=2);
  for(const car of state.cars){spawns.add(car.id);const r=trafficRoutes.find(r=>r.id===car.route);for(const j of r.junctions)if(car.waiting==='signal'&&Math.abs(car.s-j.entry)<1)assert.notEqual(state.signals[r.axis],'green');
    for(const other of state.cars)if(other.id!==car.id&&car.committed&&other.committed===car.committed)assert.equal(car.axis,other.axis);
  }
}
assert.ok(spawns.size<20,'low-frequency spawning');
for(const route of Object.values(pedestrianRoutes)){
  const walker=createPedestrian(route),far={x:0,y:0};walker.step(2,far);let p=walker.step(1,far);assert.ok(p.x>route[0].x);
  const paused=walker.step(10,far,true);assert.equal(paused.x,p.x);assert.equal(paused.walking,false);
  const near=walker.step(10,{x:p.x+50,y:p.y});assert.equal(near.x,p.x);
  let previous=p.x,sawReturn=false;
  for(let i=0;i<700;i++){p=walker.step(.1,far);assert.ok(p.x>=route[0].x&&p.x<=route[1].x);assert.equal(p.y,route[0].y);if(p.x<previous)sawReturn=true;previous=p.x;}
  assert.ok(sawReturn,'walker returns along the same clear sidewalk');
}
traffic.reset();assert.equal(traffic.snapshot().time,0);assert.equal(traffic.snapshot().cars.length,0);
console.log('Street life passed: synchronized signals, red stop/green release, yielding, occupied intersection clearance, sparse traffic and pausable pedestrian patrols.');
