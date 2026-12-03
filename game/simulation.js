import { nearest, atDistance } from './track.js';
import { gripAt } from './rubber.js';

export const cars = [
  { name:'Rivet', max:185, acceleration:78, grip:4.4, turn:2.3, length:36, width:23 },
  { name:'Dart', max:205, acceleration:77, grip:3.8, turn:2.0, length:42, width:20 },
  { name:'Manta', max:170, acceleration:82, grip:5.2, turn:2.5, length:34, width:27 }
];
export const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
export const wrapAngle = x => Math.atan2(Math.sin(x),Math.cos(x));

export function makeCar(track, type=0, distance=0, lane=0) {
  const p=atDistance(track,distance);
  return { x:p.x-Math.sin(p.angle)*lane, y:p.y+Math.cos(p.angle)*lane, angle:p.angle,
    vx:0, vy:0, speed:0, slip:0, type, surface:1, offroad:false, s:p.s,
    drifting:false, steer:0, gate:0, lastGate:-1, laps:0, lapTimes:[], lapStart:0, lapPenaltyStart:0,
    started:false, finished:false, finishTime:null, penalty:0 };
}

export function stepCar(car, input, track, dt, rubber=null) {
  const spec=cars[car.type], n=nearest(track,car.x,car.y);
  car.offroad=n.distance>track.width/2;
  car.roadDistance=n.distance;
  const c=Math.cos(car.angle), s=Math.sin(car.angle);
  let forward=car.vx*c+car.vy*s, side=-car.vx*s+car.vy*c;
  const drift=input.drift && Math.abs(forward)>55;
  const surface=gripAt(rubber,car.x,car.y);
  const grip=spec.grip * (car.offroad?.45:surface) * (drift?.40:1);
  const turn=spec.turn*clamp(Math.abs(forward)/85,0,1)*clamp(190/(Math.abs(forward)+40),.5,1);
  car.angle += input.steer * turn * dt * (forward<0?-1:1);
  const throttle=clamp(input.throttle,0,1), brake=clamp(input.brake,0,1);
  forward += (throttle*spec.acceleration*(1-Math.max(0,forward)/spec.max) - brake*155*Math.sign(forward) - forward*(car.offroad?1.8:.18) - (drift?24:0))*dt;
  forward=clamp(forward,0,spec.max);
  side *= Math.exp(-grip*dt);
  car.vx=forward*c-side*s; car.vy=forward*s+side*c;
  car.x+=car.vx*dt; car.y+=car.vy*dt;
  car.speed=Math.hypot(car.vx,car.vy); car.slip=Math.atan2(Math.abs(side),Math.max(1,Math.abs(forward)));
  car.surface=car.offroad?1:surface; car.s=n.s;
  car.drifting=drift;car.steer=input.steer;
  return car;
}

export function aiInput(car,track,field,skill=1,lane=0){
  const n=nearest(track,car.x,car.y), look=38+car.speed*.27;
  const gate=track.gates[car.gate],remaining=(gate.s-n.s+track.length)%track.length;
  const aim=atDistance(track,n.s+Math.min(look,remaining+8)), later=atDistance(track,n.s+look+65);
  const curvature=Math.abs(wrapAngle(later.angle-aim.angle))/65;
  const desired=Math.min(cars[car.type].max*.72*skill,Math.sqrt(145*skill/Math.max(.006,curvature)));
  let offset=lane;
  const ahead=field.find(other=>other!==car && !other.finished && Math.hypot(other.x-car.x,other.y-car.y)<75 && (other.x-car.x)*Math.cos(car.angle)+(other.y-car.y)*Math.sin(car.angle)>12);
  if(ahead && curvature<.009)offset=lane>=0?-21:21;
  const x=aim.x-Math.sin(aim.angle)*offset, y=aim.y+Math.cos(aim.angle)*offset;
  const error=wrapAngle(Math.atan2(y-car.y,x-car.x)-car.angle);
  return {throttle:car.speed<desired+4?1:.1,brake:car.speed>desired+9?clamp((car.speed-desired)/40,0,1):0,
    steer:clamp(error*2.0,-1,1),drift:false};
}

export function resolveContacts(field){
  for(let i=0;i<field.length;i++)for(let j=i+1;j<field.length;j++){
    const a=field[i],b=field[j];if(a.finished||b.finished)continue;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),min=26;
    if(d>=min || d<.01)continue;
    const nx=dx/d,ny=dy/d,overlap=(min-d)*.5;
    a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
    const closing=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
    if(closing<0){const impulse=-closing*.58;a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;}
  }
}
