import assert from 'node:assert/strict';
import { tracks } from '../game/track.js';
import { makeRace, stepRace } from '../game/race.js';
import { aiInput } from '../game/simulation.js';

for(const track of tracks){
  const race=makeRace(track);
  for(let i=0;i<27000;i++){
    stepRace(race,aiInput(race.player,track,race.field,1.04,0),1/120);
    if(race.state==='results')break;
  }
  assert(race.player.finished,`${track.name}: player must finish three validated laps`);
  assert(race.field.every(c=>c.finished),`${track.name}: every physical rival must be allowed to finish`);
  const spread=Math.max(...race.field.map(c=>c.finishTime))-Math.min(...race.field.map(c=>c.finishTime));
  assert(spread<15,`${track.name}: field must finish within 15 seconds, observed ${spread}`);
  console.log(JSON.stringify({track:track.name,time:race.player.finishTime,fieldTimes:race.field.map(c=>c.finishTime)}));
}
