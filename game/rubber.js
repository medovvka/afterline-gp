import { nearest } from './track.js';

export const RUBBER_GRIP = 1.20;
const CELL=40, RADIUS=17;
const key=(x,y)=>`${Math.floor(x/CELL)},${Math.floor(y/CELL)}`;
export function makeRubber(){return { pending:[], active:[], cells:new Map(), laid:new Set() };}

export function segmentDistance(x,y,mark){
  const dx=mark.x2-mark.x1,dy=mark.y2-mark.y1;
  const t=Math.max(0,Math.min(1,((x-mark.x1)*dx+(y-mark.y1)*dy)/(dx*dx+dy*dy||1)));
  return Math.hypot(x-mark.x1-dx*t,y-mark.y1-dy*t);
}

export function gripAt(rubber,x,y){
  if(!rubber)return 1;
  const marks=rubber.cells.get(key(x,y));
  return marks?.some(m=>segmentDistance(x,y,m)<=RADIUS)?RUBBER_GRIP:1;
}

export function layRubber(rubber,car,track,previous){
  const n=nearest(track,car.x,car.y), dx=car.x-previous.x,dy=car.y-previous.y;
  const distance=Math.hypot(dx,dy), along=dx*Math.cos(n.angle)+dy*Math.sin(n.angle);
  if(!car.drifting || car.speed<65 || car.slip<.08 || car.slip>.72 || n.distance>track.width/2-13 || distance<5 || along<distance*.55)return false;
  const cell=`${Math.floor(n.s/9)},${Math.floor(((car.x-n.x)*-Math.sin(n.angle)+(car.y-n.y)*Math.cos(n.angle))/14)}`;
  if(rubber.laid.has(cell) || rubber.pending.length+rubber.active.length>=2400)return false;
  rubber.laid.add(cell);
  rubber.pending.push({x1:previous.x,y1:previous.y,x2:car.x,y2:car.y});
  return true;
}

export function activateRubber(rubber){
  const count=rubber.pending.length;
  for(const mark of rubber.pending){
    rubber.active.push(mark);
    for(let x=Math.floor((Math.min(mark.x1,mark.x2)-RADIUS)/CELL);x<=Math.floor((Math.max(mark.x1,mark.x2)+RADIUS)/CELL);x++){
      for(let y=Math.floor((Math.min(mark.y1,mark.y2)-RADIUS)/CELL);y<=Math.floor((Math.max(mark.y1,mark.y2)+RADIUS)/CELL);y++){
        const k=`${x},${y}`;if(!rubber.cells.has(k))rubber.cells.set(k,[]);rubber.cells.get(k).push(mark);
      }
    }
  }
  rubber.pending=[];
  return count;
}
