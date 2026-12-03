import { atDistance, nearest } from './track.js';
import { makeCar, stepCar, aiInput, resolveContacts, clamp } from './simulation.js';
import { makeRubber, layRubber, activateRubber } from './rubber.js';

const names=['YOU','VESPER','BOLT','KESTREL','FLINT','SABLE','COPPER','ROOK'];
export function makeRace(track,type=0){
  const field=names.map((name,i)=>Object.assign(makeCar(track,i?i%3:type,track.start-28-Math.floor(i/2)*44,i%2?19:-19),
    {id:i,name,skill:.97+(i%4)*.015,lane:i%2?8:-8,markFrom:null}));
  return {track,field,player:field[0],rubber:makeRubber(),time:0,countdown:3.4,state:'countdown',events:[],particles:[],finishOrder:[],recoveryCount:0};
}

export function crossGate(car,previous,track,time){
  if(car.finished)return false;
  const gate=track.gates[car.gate],cx=Math.cos(gate.angle),cy=Math.sin(gate.angle);
  const before=(previous.x-gate.x)*cx+(previous.y-gate.y)*cy;
  const after=(car.x-gate.x)*cx+(car.y-gate.y)*cy;
  if(before>=0 || after<0 || Math.hypot(car.x-previous.x,car.y-previous.y)>30)return false;
  const t=-before/(after-before),x=previous.x+(car.x-previous.x)*t,y=previous.y+(car.y-previous.y)*t;
  if(Math.abs((x-gate.x)*-cy+(y-gate.y)*cx)>track.width*.54)return false;
  const completed=car.gate===0 && car.started;
  car.lastGate=car.gate;car.gate=(car.gate+1)%track.gates.length;
  if(completed){
    car.laps++;car.lapTimes.push(time-car.lapStart+car.penalty-car.lapPenaltyStart);car.lapStart=time;car.lapPenaltyStart=car.penalty;
    if(car.laps===3){car.finished=true;car.finishTime=time+car.penalty;}
  }else if(!car.started){car.started=true;car.lapStart=time;car.lapPenaltyStart=car.penalty;}
  return completed;
}

export function recoverCar(race,car=race.player){
  if(car.finished || race.state!=='racing')return;
  const gate=car.lastGate<0?race.track.start-25:race.track.start+race.track.length*car.lastGate/race.track.gates.length+10;
  const p=atDistance(race.track,gate);
  Object.assign(car,{x:p.x,y:p.y,angle:p.angle,vx:0,vy:0,speed:0,slip:0,markFrom:null});
  car.penalty+=3;race.recoveryCount++;race.events.push({text:'Recovered at checkpoint · +3 seconds',until:race.time+3});
}

export function raceProgress(race,car){
  const spacing=race.track.length/race.track.gates.length;
  const s=nearest(race.track,car.x,car.y).s;
  if(!car.started){const d=(s-race.track.start+race.track.length*1.5)%race.track.length-race.track.length/2;return Math.min(0,d);}
  const gate=race.track.gates[car.lastGate];
  const since=(s-gate.s+race.track.length*1.5)%race.track.length-race.track.length/2;
  return car.laps*race.track.length+car.lastGate*spacing+clamp(since,0,spacing);
}

export function raceOrder(race){
  return [...race.field].sort((a,b)=>{
    if(a.finished||b.finished)return a.finished&&b.finished?a.finishTime-b.finishTime:a.finished?-1:1;
    return raceProgress(race,b)-raceProgress(race,a);
  });
}

export function stepRace(race,input,dt){
  if(race.state==='paused'||race.state==='results')return;
  if(race.state==='countdown'){
    race.countdown-=dt;
    if(race.countdown<=0){race.state='racing';race.events.push({text:'GO · Find your braking point',until:2});}
    return;
  }
  race.time+=dt;
  const previousPositions=race.field.map(car=>({x:car.x,y:car.y}));
  for(const car of race.field){
    if(car.finished)continue;
    const previous={x:car.x,y:car.y};
    const control=car.id===0?input:aiInput(car,race.track,race.field,car.skill,car.lane);
    stepCar(car,control,race.track,dt,race.rubber);
    if(car.id===0){
      if(!car.markFrom)car.markFrom=previous;
      if(Math.hypot(car.x-car.markFrom.x,car.y-car.markFrom.y)>=6){layRubber(race.rubber,car,race.track,car.markFrom);car.markFrom={x:car.x,y:car.y};}
    }
    const scrape=car.roadDistance>race.track.width/2-13 && car.roadDistance<race.track.width/2+4 && car.speed>75 && car.slip>.08;
    if((car.offroad||car.drifting||scrape) && car.speed>45 && race.particles.length<120 && Math.floor(race.time*120)%5===0){
      race.particles.push({x:car.x-Math.cos(car.angle)*13,y:car.y-Math.sin(car.angle)*13,vx:car.vx*(scrape?-.4:.15),vy:car.vy*(scrape?-.4:.15),life:scrape?.25:.5,kind:scrape?'spark':car.offroad?'dust':'skid'});
    }
  }
  resolveContacts(race.field);
  for(const car of race.field){
    if(car.finished)continue;
    if(crossGate(car,previousPositions[car.id],race.track,race.time) && car.id===0){
      const count=activateRubber(race.rubber);
      race.events.push({text:count?`${count} rubber segments cured · Your line now has more grip`:'Lap complete · Brake early, exit clean',until:race.time+4});
    }
    if(car.finished){race.finishOrder.push(car.id);if(car.id===0){race.state='finishing';race.finishDeadline=race.time+40;}}
  }
  if(race.player.finished && (race.field.every(c=>c.finished) || race.time>=race.finishDeadline))race.state='results';
  for(const p of race.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}race.particles=race.particles.filter(p=>p.life>0);
  race.events=race.events.filter(e=>e.until>race.time);
}
