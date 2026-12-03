import assert from 'node:assert/strict';
import { makeCar, stepCar } from '../game/simulation.js';
import { hookyard, atDistance } from '../game/track.js';
import { makeRace, stepRace } from '../game/race.js';

const car=makeCar(hookyard);
for(let i=0;i<360;i++)stepCar(car,{throttle:0,brake:1,steer:0,drift:false},hookyard,1/120);
assert.equal(car.speed,0,'braking a stopped car must not propel it backwards');
for(let i=0;i<240;i++)stepCar(car,{throttle:1,brake:0,steer:0,drift:false},hookyard,1/120);
assert(car.speed>80 && !car.offroad,'throttle must drive along the start straight');
const race=makeRace(hookyard),p=atDistance(hookyard,820);race.state='racing';
Object.assign(race.player,{x:p.x-Math.sin(p.angle)*40,y:p.y+Math.cos(p.angle)*40,angle:p.angle,vx:Math.cos(p.angle)*110-Math.sin(p.angle)*20,vy:Math.sin(p.angle)*110+Math.cos(p.angle)*20,speed:112});
for(let i=0;i<15;i++)stepRace(race,{throttle:0,brake:0,steer:0,drift:false},1/120);
assert(race.particles.some(p=>p.kind==='spark'),'a fast lateral curb scrape needs visible sparks');
console.log('Initial driving checks passed.');
