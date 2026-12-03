import { atDistance } from './track.js';
import { cars } from './simulation.js';

const palette=['#ffc45e','#dd735c','#6fc0cb','#e3e1cc','#a6b576','#b3a2ca','#dcab75','#88a4bb'];
function circuitPath(ctx,track){ctx.beginPath();track.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();}
function label(ctx,text,x,y,size=14,color='#596365'){ctx.fillStyle=color;ctx.font=`600 ${size}px system-ui`;ctx.fillText(text,x,y);}

export function makeScenery(track){
  const layer=document.createElement('canvas');layer.width=1280;layer.height=720;const ctx=layer.getContext('2d');
  ctx.fillStyle='#c6baa5';ctx.fillRect(0,0,1280,720);
  ctx.strokeStyle='#b6ac99';ctx.lineWidth=1;
  for(let x=20;x<1280;x+=110){ctx.beginPath();ctx.moveTo(x,90);ctx.lineTo(x,644);ctx.stroke();}
  for(let y=100;y<650;y+=110){ctx.beginPath();ctx.moveTo(25,y);ctx.lineTo(1255,y);ctx.stroke();}
  ctx.fillStyle='#a99f8d';ctx.fillRect(35,124,78,114);ctx.fillRect(1150,190,90,220);
  ctx.fillStyle='#596768';ctx.fillRect(28,115,78,114);ctx.fillRect(1143,181,90,220);
  ctx.fillStyle='#788585';ctx.fillRect(36,122,61,98);ctx.fillRect(1151,190,73,201);
  for(let y=125;y<220;y+=13){ctx.fillStyle='#637474';ctx.fillRect(36,y,61,3);}
  for(let x=1158;x<1220;x+=14){ctx.fillStyle='#637474';ctx.fillRect(x,190,3,201);}
  circuitPath(ctx,track);ctx.lineJoin='round';ctx.lineCap='round';
  ctx.strokeStyle='#8c877d';ctx.lineWidth=track.width+29;ctx.stroke();
  ctx.strokeStyle='#eee3cd';ctx.lineWidth=track.width+17;ctx.stroke();
  ctx.strokeStyle='#b4634c';ctx.setLineDash([16,16]);ctx.lineWidth=track.width+12;ctx.stroke();ctx.setLineDash([]);
  ctx.strokeStyle='#233a48';ctx.lineWidth=track.width;ctx.stroke();
  ctx.strokeStyle='#2c4554';ctx.lineWidth=track.width-7;ctx.stroke();
  ctx.strokeStyle='#8da0a2';ctx.lineWidth=1.4;ctx.setLineDash([10,21]);ctx.stroke();ctx.setLineDash([]);
  for(let s=160;s<track.length;s+=300){const p=atDistance(track,s);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.strokeStyle='#8c9d9b80';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,-4);ctx.lineTo(1,0);ctx.lineTo(-7,4);ctx.stroke();ctx.restore();}
  const start=atDistance(track,track.start);
  ctx.save();ctx.translate(start.x,start.y);ctx.rotate(start.angle);
  for(let row=0;row<10;row++)for(let col=0;col<3;col++){ctx.fillStyle=(row+col)%2?'#172b35':'#f7eedb';ctx.fillRect(-9+col*6,-track.width/2+row*track.width/10,6,track.width/10);}
  ctx.fillStyle='#f7eedb';ctx.fillRect(-14,-track.width/2,3,track.width);
  ctx.fillStyle='#293c44';ctx.fillRect(-21,track.width/2+12,70,28);
  label(ctx,'FINISH',-15,track.width/2+31,14,'#f5ead4');
  for(let row=0;row<4;row++)for(let lane=-1;lane<=1;lane+=2){ctx.strokeStyle='#ccd1c1';ctx.lineWidth=1;ctx.strokeRect(-45-row*44,lane*18-10,30,20);}
  ctx.restore();
  label(ctx,'AFTERLINE',527,260,20,'#767b75');label(ctx,'TEST YARD / 03',530,281,11,'#767b75');
  ctx.fillStyle='#a49c8a';ctx.fillRect(550,310,86,15);ctx.fillStyle='#ded4be';ctx.fillRect(546,305,86,15);
  for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(563+i*25,313,6,0,Math.PI*2);ctx.fillStyle='#8e9a92';ctx.fill();}
  label(ctx,track.name.toUpperCase(),58,100,17,'#394f54');label(ctx,'TEST SECTOR 26',1080,630,12,'#68736d');
  return layer;
}

export function drawCar(ctx,car,scale=1){
  const spec=cars[car.type],l=spec.length/2,w=spec.width/2;
  ctx.save();ctx.translate(car.x+3,car.y+5);ctx.rotate(car.angle);ctx.fillStyle='#17283266';ctx.fillRect(-l,-w,l*2,w*2);ctx.restore();
  ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.angle);ctx.scale(scale,scale);
  if(car.speed>105){ctx.strokeStyle=car.id===0?'#fff0c766':'#c7d3cd44';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-l-3,-w);ctx.lineTo(-l-3-(car.speed-100)*.16,-w);ctx.moveTo(-l-3,w);ctx.lineTo(-l-3-(car.speed-100)*.16,w);ctx.stroke();}
  ctx.fillStyle='#17272d';ctx.fillRect(-l+2,-w-3,10,5);ctx.fillRect(-l+2,w-2,10,5);
  for(const side of [-1,1]){ctx.save();ctx.translate(l-9,side*(w+1));ctx.rotate(car.steer*.25);ctx.fillRect(-5,-2.5,10,5);ctx.restore();}
  ctx.translate(0,Math.max(-1.5,Math.min(1.5,car.steer*car.speed*.012)));
  ctx.fillStyle=palette[car.id??0];ctx.beginPath();
  if(car.type===1){ctx.moveTo(l,-w+5);ctx.lineTo(l,w-5);ctx.lineTo(l-9,w);ctx.lineTo(-l,w-2);ctx.lineTo(-l,-w+2);ctx.lineTo(l-9,-w);}
  else if(car.type===2){ctx.moveTo(l-4,-w);ctx.lineTo(l,w-6);ctx.lineTo(l-5,w);ctx.lineTo(-l+4,w);ctx.lineTo(-l,w-5);ctx.lineTo(-l,-w+5);ctx.lineTo(-l+4,-w);}
  else ctx.roundRect(-l,-w,l*2,w*2,4);
  ctx.closePath();ctx.fill();ctx.strokeStyle='#122d3a';ctx.lineWidth=1.3;ctx.stroke();
  ctx.fillStyle='#173645';ctx.beginPath();ctx.moveTo(7,-w+3);ctx.lineTo(10,w-4);ctx.lineTo(-4,w-3);ctx.lineTo(-6,-w+3);ctx.closePath();ctx.fill();
  ctx.fillStyle='#37606d';ctx.fillRect(-11,-w+4,5,w*2-8);
  ctx.fillStyle='#fff3cf';ctx.fillRect(l-4,-w+3,3,5);ctx.fillRect(l-4,w-8,3,5);
  ctx.fillStyle='#a54339';ctx.fillRect(-l+1,-w+3,2,4);ctx.fillRect(-l+1,w-7,2,4);
  if(car.id===0){ctx.fillStyle='#172f3c';ctx.fillRect(-l+6,-2,10,4);ctx.fillStyle='#fff4d5';ctx.font='bold 9px system-ui';ctx.fillText('1',-l+8,3);}
  if(car.surface>1){ctx.strokeStyle='#ffce6e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-l+2,-w-5);ctx.lineTo(l-3,-w-5);ctx.moveTo(-l+2,w+5);ctx.lineTo(l-3,w+5);ctx.stroke();}
  ctx.restore();
  if(car.id===0){ctx.fillStyle='#ffcc68';ctx.beginPath();ctx.moveTo(car.x-5,car.y-27);ctx.lineTo(car.x+5,car.y-27);ctx.lineTo(car.x,car.y-21);ctx.fill();}
}

function drawRubber(ctx,marks,active){
  if(active){
    ctx.strokeStyle='#eab55218';ctx.lineWidth=32;ctx.lineCap='round';ctx.beginPath();
    for(const m of marks){ctx.moveTo(m.x1,m.y1);ctx.lineTo(m.x2,m.y2);}ctx.stroke();
  }
  ctx.strokeStyle=active?'#f3b54f':'#ffcf72';ctx.lineWidth=active?3.5:2.5;ctx.lineCap='butt';ctx.setLineDash(active?[]:[3,4]);
  for(const m of marks){
    const dx=m.x2-m.x1,dy=m.y2-m.y1,d=Math.hypot(dx,dy)||1,nx=-dy/d*9,ny=dx/d*9;
    for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(m.x1+nx*side,m.y1+ny*side);ctx.lineTo(m.x2+nx*side,m.y2+ny*side);ctx.stroke();}
    if(active){ctx.strokeStyle='#2b3e42';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(m.x1-nx,m.y1-ny);ctx.lineTo(m.x1+nx,m.y1+ny);ctx.stroke();ctx.strokeStyle='#f3b54f';ctx.lineWidth=3.5;}
  }ctx.setLineDash([]);
}

export function drawRace(ctx,scenery,race){
  ctx.drawImage(scenery,0,0);drawRubber(ctx,race.rubber.active,true);drawRubber(ctx,race.rubber.pending,false);
  for(const p of race.particles){
    if(p.kind==='spark'){ctx.globalAlpha=Math.min(1,p.life*3);ctx.strokeStyle='#ffe6a3';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(p.x-p.vx*.08,p.y-p.vy*.08);ctx.lineTo(p.x,p.y);ctx.stroke();}
    else{ctx.globalAlpha=p.life;ctx.fillStyle=p.kind==='dust'?'#d1bd94':'#e7c181';ctx.beginPath();ctx.arc(p.x,p.y,(.6-p.life)*9+1,0,Math.PI*2);ctx.fill();}
  }ctx.globalAlpha=1;
  for(const car of [...race.field].sort((a,b)=>a.id===0?1:b.id===0?-1:a.y-b.y))drawCar(ctx,car);
  if(race.state==='countdown'){
    const text=race.countdown>.4?String(Math.ceil(race.countdown-.4)):'GO';
    ctx.fillStyle='#172c37e8';ctx.fillRect(540,420,200,108);ctx.textAlign='center';label(ctx,text,640,501,72,'#ffcb67');ctx.textAlign='left';
    for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(595+i*45,407,9,0,Math.PI*2);ctx.fillStyle=race.countdown>3-i?'#b25643':'#ffcb67';ctx.fill();}
  }
}
