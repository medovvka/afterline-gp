import assert from 'node:assert/strict';
import { makeCar, stepCar } from '../game/simulation.js';
import { hookyard } from '../game/track.js';

const car=makeCar(hookyard);
for(let i=0;i<360;i++)stepCar(car,{throttle:0,brake:1,steer:0,drift:false},hookyard,1/120);
assert.equal(car.speed,0,'braking a stopped car must not propel it backwards');
for(let i=0;i<240;i++)stepCar(car,{throttle:1,brake:0,steer:0,drift:false},hookyard,1/120);
assert(car.speed>80 && !car.offroad,'throttle must drive along the start straight');
console.log('Initial driving checks passed.');
