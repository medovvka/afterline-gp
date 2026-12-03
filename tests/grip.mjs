import assert from 'node:assert/strict';
import { hookyard, atDistance, nearest } from '../game/track.js';
import { makeCar, stepCar, aiInput } from '../game/simulation.js';
import { makeRubber, gripAt, layRubber, activateRubber, RUBBER_GRIP } from '../game/rubber.js';
import { makeRace, crossGate, stepRace, recoverCar } from '../game/race.js';

const dt=1/120, track=hookyard;
function movingCar(speed,s=760){const c=makeCar(track,0,s);c.vx=Math.cos(c.angle)*speed;c.vy=Math.sin(c.angle)*speed;c.speed=speed;return c;}
function runCorner(initial,inputs,rubber){
  const c=structuredClone(initial),series=[];let slip=0,error=0,offroad=0,onPatch=0;
  for(let i=0;i<inputs.length;i++){
    stepCar(c,inputs[i],track,dt,rubber);slip+=c.slip;error+=nearest(track,c.x,c.y).distance;offroad+=+c.offroad;onPatch+=+(c.surface>1);
    if(i%30===0)series.push({t:i*dt,x:c.x,y:c.y,slip:c.slip,speed:c.speed,crossTrack:nearest(track,c.x,c.y).distance,grip:c.surface});
  }
  return {meanSlip:slip/inputs.length,meanCrossTrack:error/inputs.length,offroadSeconds:offroad*dt,onPatchSeconds:onPatch*dt,exitSpeed:c.speed,exitX:c.x,exitY:c.y,series};
}

const pairs=[];
for(const speed of [85,110,135]){
  const initial=movingCar(speed),reference=structuredClone(initial),inputs=[],rubber=makeRubber();let previous={x:reference.x,y:reference.y};
  for(let i=0;i<540;i++){
    const input=aiInput(reference,track,[],1.04,0);input.brake=i<30?(.15*(speed/110)):input.brake;inputs.push(input);
    stepCar(reference,input,track,dt);
    if(Math.hypot(reference.x-previous.x,reference.y-previous.y)>4){rubber.pending.push({x1:previous.x,y1:previous.y,x2:reference.x,y2:reference.y});previous={x:reference.x,y:reference.y};}
  }
  const disabled=runCorner(initial,inputs,null),pending=runCorner(initial,inputs,rubber);
  assert.deepEqual(pending,disabled,'pending marks must have exactly the normal trajectory');
  activateRubber(rubber);
  const active=runCorner(initial,inputs,rubber),reduction=1-active.meanSlip/disabled.meanSlip;
  assert(Math.hypot(active.exitX-disabled.exitX,active.exitY-disabled.exitY)>1,'grip must change the real trajectory');
  assert(reduction>.10,`representative corner at ${speed}: at least 10% less lateral slip`);
  assert(active.offroadSeconds<=disabled.offroadSeconds,'grip should not add an off-road excursion');
  pairs.push({initialSpeed:speed,identicalInputs:inputs.length,disabled,active,slipReduction:reduction});
}

const rubber=makeRubber(),car=movingCar(95,820);car.drifting=true;car.slip=.25;
const prev={x:car.x-Math.cos(car.angle)*8,y:car.y-Math.sin(car.angle)*8};
assert(layRubber(rubber,car,track,prev),'a controlled forward drift must lay rubber');
assert.equal(gripAt(rubber,car.x,car.y),1,'new rubber is pending');
assert(!layRubber(rubber,car,track,prev),'repeated same-cell marks must not stack');
assert(!layRubber(makeRubber(),car,track,{x:car.x,y:car.y}),'stationary farming is forbidden');
assert(!layRubber(makeRubber(),car,track,{x:car.x+Math.cos(car.angle)*8,y:car.y+Math.sin(car.angle)*8}),'reverse progress cannot farm rubber');
const offroad={...car,x:car.x-Math.sin(car.angle)*100,y:car.y+Math.cos(car.angle)*100};
assert(!layRubber(makeRubber(),offroad,track,{x:offroad.x-8,y:offroad.y}),'off-road drifts cannot lay rubber');
activateRubber(rubber);
assert.equal(gripAt(rubber,car.x,car.y),RUBBER_GRIP);
rubber.pending=[...rubber.active];activateRubber(rubber);
assert.equal(gripAt(rubber,car.x,car.y),RUBBER_GRIP,'overlapping active segments have no stacking bonus');
assert.equal(gripAt(rubber,40,40),1,'off-patch asphalt has no bonus');
const away=movingCar(100,300),controls=Array.from({length:60},()=>({throttle:1,brake:0,steer:0,drift:false}));
assert.deepEqual(runCorner(away,controls,rubber),runCorner(away,controls,null),'off-patch trajectories are identical');
const rival={...car,id:4};stepCar(car,{throttle:0,brake:0,steer:0,drift:false},track,dt,rubber);stepCar(rival,{throttle:0,brake:0,steer:0,drift:false},track,dt,rubber);
assert.equal(rival.surface,car.surface,'player and rival receive the same active-surface multiplier');
const noBoost=movingCar(95,820),onRubber=structuredClone(noBoost);
stepCar(noBoost,{throttle:1,brake:0,steer:0,drift:false},track,dt);
stepCar(onRubber,{throttle:1,brake:0,steer:0,drift:false},track,dt,rubber);
for(const property of ['x','y','vx','vy','speed'])assert.equal(onRubber[property],noBoost[property],'active rubber adds no engine impulse');

function crossing(c,index,forward=true,time=1){
  const g=track.gates[index],dx=Math.cos(g.angle)*3,dy=Math.sin(g.angle)*3;
  const before={x:g.x-dx*(forward?1:-1),y:g.y-dy*(forward?1:-1)};
  c.x=g.x+dx*(forward?1:-1);c.y=g.y+dy*(forward?1:-1);
  return crossGate(c,before,track,time);
}
const lapCar=makeCar(track);
crossing(lapCar,0);assert.equal(lapCar.laps,0);crossing(lapCar,0);assert.equal(lapCar.laps,0,'finish-line shuttling cannot earn a lap');
crossing(lapCar,1,false);assert.equal(lapCar.gate,1,'reverse gate crossings are ignored');
crossing(lapCar,15);crossing(lapCar,0);assert.equal(lapCar.laps,0,'cutting checkpoints cannot earn a lap');
for(let gate=1;gate<16;gate++)crossing(lapCar,gate,true,gate+1);
assert(crossing(lapCar,0,true,20));assert.equal(lapCar.laps,1);
const penalized=makeCar(track);crossing(penalized,0,true,1);
for(let gate=1;gate<16;gate++)crossing(penalized,gate,true,gate+1);
penalized.penalty=3;crossing(penalized,0,true,20);assert.equal(penalized.lapTimes[0],22,'recovery penalty also belongs in the lap time');
const race=makeRace(track);race.state='racing';race.rubber.pending=[...rubber.active];
const g=track.gates[0];Object.assign(race.player,{x:g.x-Math.cos(g.angle)*.3,y:g.y-Math.sin(g.angle)*.3,angle:g.angle,vx:Math.cos(g.angle)*90,vy:Math.sin(g.angle)*90,speed:90,started:true,gate:1});
stepRace(race,{throttle:0,brake:0,steer:0,drift:false},dt);assert.equal(race.rubber.active.length,0,'invalid finish crossing cannot cure rubber');
Object.assign(race.player,{x:g.x-Math.cos(g.angle)*.3,y:g.y-Math.sin(g.angle)*.3,gate:0});
stepRace(race,{throttle:0,brake:0,steer:0,drift:false},dt);assert(race.rubber.active.length>0,'valid player lap activates pending marks in the runtime loop');
const gateBefore=race.player.gate,lapsBefore=race.player.laps;recoverCar(race);
assert.equal(race.player.gate,gateBefore);assert.equal(race.player.laps,lapsBefore);assert.equal(race.player.penalty,3);

const normal=movingCar(95,200),abuse=structuredClone(normal);
for(let i=0;i<360;i++){
  stepCar(normal,{throttle:1,brake:0,steer:0,drift:false},track,dt);
  stepCar(abuse,{throttle:1,brake:0,steer:0,drift:true},track,dt);
}
assert(normal.s>abuse.s+20,'holding handbrake on the straight loses distance');
const handling=[0,1,2].map(type=>{
  const c=movingCar(110);c.type=type;let slip=0;
  for(let i=0;i<210;i++){stepCar(c,{throttle:.65,brake:i<30?.2:0,steer:-.38,drift:false},track,dt);slip+=c.slip;}
  return {type,meanSlip:slip/210,x:c.x,y:c.y,exitSpeed:c.speed};
});
assert(handling[2].meanSlip<handling[1].meanSlip,'Manta must hold a tighter lateral slip than Dart');
assert(Math.hypot(handling[1].x-handling[2].x,handling[1].y-handling[2].y)>5,'car choice must change actual corner trajectories');
console.log(JSON.stringify({passed:true,multiplier:RUBBER_GRIP,pairs,handling,negativeChecks:['pending','off-patch','no stacking','equal surfaces','no engine boost','stationary','off-road','reverse drift','reverse gate','cut lap','valid lap activation'],straight:{normalDistance:normal.s-200,handbrakeDistance:abuse.s-200}},null,2));
