let context,engine,engineGain,skid,skidGain,enabled=true;
export function unlockAudio(){
  if(context){context.resume();return;}
  context=new AudioContext();engine=context.createOscillator();engine.type='sawtooth';
  const filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=520;
  engineGain=context.createGain();engineGain.gain.value=0;engine.connect(filter).connect(engineGain).connect(context.destination);engine.start();
  const buffer=context.createBuffer(1,context.sampleRate,context.sampleRate),data=buffer.getChannelData(0);let seed=117;
  for(let i=0;i<data.length;i++){seed=(seed*16807)%2147483647;data[i]=(seed/2147483647-.5)*.6;}
  skid=context.createBufferSource();skid.buffer=buffer;skid.loop=true;
  const band=context.createBiquadFilter();band.type='bandpass';band.frequency.value=1450;
  skidGain=context.createGain();skidGain.gain.value=0;skid.connect(band).connect(skidGain).connect(context.destination);skid.start();
}
export function toggleAudio(){enabled=!enabled;return enabled;}
export function updateAudio(car,running){
  if(!context)return;const now=context.currentTime,play=running&&enabled;
  engine.frequency.setTargetAtTime(48+car.speed*.9,now,.06);engineGain.gain.setTargetAtTime(play?.025:0,now,.06);
  skidGain.gain.setTargetAtTime(play&&car.slip>.12?Math.min(.045,car.slip*.07):0,now,.05);
}
export function beep(frequency=520,duration=.12){
  if(!context||!enabled)return;const o=context.createOscillator(),g=context.createGain(),now=context.currentTime;
  o.frequency.value=frequency;g.gain.setValueAtTime(.035,now);g.gain.exponentialRampToValueAtTime(.001,now+duration);o.connect(g).connect(context.destination);o.start();o.stop(now+duration);
}
