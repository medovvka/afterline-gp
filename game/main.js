import { tracks } from './track.js';
import { makeRace, stepRace, raceOrder, raceProgress, recoverCar } from './race.js';
import { makeScenery, drawRace } from './render.js';
import { unlockAudio, updateAudio, toggleAudio, beep } from './audio.js';

const $=selector=>document.querySelector(selector),canvas=$('canvas'),ctx=canvas.getContext('2d');
const keys=new Set(),dt=1/120;let race=makeRace(tracks[0]),scenery=makeScenery(tracks[0]),last=performance.now(),accumulator=0;
let mode='menu',previousState='',lastCount=4,lastLap=0,frameTimes=[],lastHud=0;
const formatTime=t=>`${Math.floor(t/60)}:${(t%60).toFixed(2).padStart(5,'0')}`;

function preview(){race=makeRace(tracks[+$('#track').value],+$('#car').value);scenery=makeScenery(race.track);}
function start(){
  unlockAudio();for(const d of document.querySelectorAll('dialog[open]'))d.close();preview();mode='race';keys.clear();lastCount=4;lastLap=0;previousState='';
}
function pause(){
  if(mode!=='race'||race.player.finished)return;
  if(race.state==='paused'){race.state=previousState;$('#paused').close();}
  else{previousState=race.state;race.state='paused';keys.clear();$('#paused').showModal();}
}
function menu(){for(const d of document.querySelectorAll('dialog[open]'))d.close();mode='menu';keys.clear();preview();$('#menu').showModal();}
$('#start').onclick=start;$('#track').onchange=preview;$('#car').onchange=preview;
$('#pause').onclick=pause;$('#resume').onclick=pause;$('#restart').onclick=start;$('#again').onclick=start;$('#choose').onclick=menu;$('#garage').onclick=menu;
$('#sound').onclick=()=>{unlockAudio();const on=toggleAudio();$('#sound').textContent=`Sound ${on?'on':'off'}`;$('#sound').setAttribute('aria-pressed',String(on));};
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('cancel',e=>{e.preventDefault();if(dialog.id==='paused')pause();});
addEventListener('keydown',e=>{
  if(mode!=='race')return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
  keys.add(e.code);
  if(!e.repeat && ['KeyP','Escape'].includes(e.code)){e.preventDefault();pause();}
  if(!e.repeat && e.code==='KeyR')recoverCar(race);
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();if(mode==='race'&&race.state!=='paused'&&race.state!=='results')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='race'&&race.state!=='paused'&&race.state!=='results')pause();});

function updateHud(){
  const order=raceOrder(race),p=race.player,position=order.indexOf(p)+1;
  $('#position').innerHTML=`${position}<small> / 8</small>`;$('#lap').innerHTML=`${Math.min(3,p.laps+1)}<small> / 3</small>`;
  $('#speed').innerHTML=`${p.finished?0:Math.round(p.speed*.8)}<small> km/h</small>`;$('#time').textContent=formatTime(p.finished?p.finishTime:race.time+p.penalty);
  const rival=order[position===1?1:position-2];
  const gap=rival?Math.abs(raceProgress(race,p)-raceProgress(race,rival))/Math.max(60,(p.speed+rival.speed)/2):0;
  $('#gap').textContent=rival?`${position===1?'-':'+'}${gap.toFixed(1)}s est · ${rival.name}`:'Finished';
  const active=p.surface>1;$('#surface-pattern').classList.toggle('active',race.rubber.active.length>0);
  $('#surface-title').textContent=active?'GRIP · ON YOUR LINE':race.rubber.active.length?'ACTIVE RUBBER':'BUILD YOUR LINE';
  $('#surface-detail').textContent=active?'More lateral hold · same engine':`${race.rubber.pending.length} pending · ${race.rubber.active.length} active segments`;
  $('#message').textContent=race.events.at(-1)?.text || (p.offroad?'Off road · ease back onto the asphalt':p.drifting?'Let it rotate. Release Space to catch it.':race.rubber.active.length?'Solid rubber holds your line. Leave it to pass.':'Short drifts now. More grip on your next lap.');
  $('#pause').disabled=mode!=='race'||p.finished;
  if(p.laps!==lastLap){lastLap=p.laps;$('#announcement').textContent=`Lap ${Math.min(3,p.laps+1)}. ${race.rubber.active.length} rubber segments active.`;beep(700,.2);}
  if(p.finished){
    if(!$('#results').open){keys.clear();beep(880,.4);$('#results').showModal();}
    $('#result-title').textContent=position===1?'First across the line.':`Finished ${position}${position===2?'nd':position===3?'rd':'th'}.`;
    $('#best-lap').textContent=`Race ${formatTime(p.finishTime)} · Best lap ${formatTime(Math.min(...p.lapTimes))} · ${race.recoveryCount} recoveries`;
    $('#standings').innerHTML=order.map((c,i)=>`<tr class="${c.id===0?'you':''}"><td>${i+1}</td><td>${c.name}</td><td>${c.finished?formatTime(c.finishTime):`Lap ${Math.min(3,c.laps+1)} · on track`}</td></tr>`).join('');
    $('#classification').textContent=race.field.every(c=>c.finished)?'Final classification · Three validated laps for every driver.':race.state==='results'?'Race closed · Unfinished drivers classified by checkpoint progress.':'Rivals are finishing on track. Classification updates live.';
  }
}
function frame(now){
  const frameMs=now-last,elapsed=Math.min(.1,frameMs/1000);last=now;frameTimes.push(frameMs);if(frameTimes.length>600)frameTimes.shift();
  if(mode==='race'){
    accumulator+=elapsed;
    while(accumulator>=dt){stepRace(race,{throttle:+(keys.has('KeyW')||keys.has('ArrowUp')),brake:+(keys.has('KeyS')||keys.has('ArrowDown')),
      steer:+(keys.has('KeyD')||keys.has('ArrowRight'))-+(keys.has('KeyA')||keys.has('ArrowLeft')),drift:keys.has('Space')},dt);accumulator-=dt;}
    const count=Math.ceil(race.countdown-.4);if(race.state==='countdown'&&count!==lastCount){lastCount=count;beep(count<=0?740:370,.13);}
  }
  drawRace(ctx,scenery,race);updateAudio(race.player,mode==='race'&&race.state==='racing');
  if(now-lastHud>80){updateHud();lastHud=now;}requestAnimationFrame(frame);
}

// Read-only telemetry lets external tests drive with real controls; it cannot move cars or advance laps.
Object.defineProperty(window,'afterline',{get:()=>({mode,state:race.state,time:race.time,countdown:race.countdown,track:{name:race.track.name,length:race.track.length,width:race.track.width,start:race.track.start,points:race.track.points},
  cars:race.field.map(c=>({...c,markFrom:undefined})),pending:race.rubber.pending.length,active:race.rubber.active.length,
  frameTimes:[...frameTimes],order:raceOrder(race).map(c=>c.id)})});
$('#menu').showModal();requestAnimationFrame(frame);
