import fs from 'node:fs';import assert from 'node:assert/strict';
import {createRegionEngine} from '../src/application/v2/createRegionEngine.js';
import {difficultyCamp} from '../src/content/v2/difficulties.js';
import {excellentPlan,PROFILE_VERSION} from './lib/player-profiles.mjs';
const rows=[];
for(const difficulty of ['normal','hard','extreme'])for(const branch of ['marsh','pass'])for(const seed of [7,42]){
 const e=createRegionEngine({journey:true,camp:difficultyCamp(difficulty),captureSnapshots:false,protectEvaluationInputs:false});const initial=e.createRun({seed,banner:'builders'});let s=initial;const commands=[],events={};
 while(!['won','lost'].includes(s.phase)&&commands.length<500){const batch=s.phase==='route-choice'?[{type:'CHOOSE_ROUTE',regionId:[branch,branch==='marsh'?'oasis':'ruins','highlands','canaan'][s.region.index-1]}]:excellentPlan(e,s);for(const c of batch){const r=e.dispatch(s,c);assert.equal(r.error,null,JSON.stringify({difficulty,branch,seed,c}));s=r.state;commands.push(c);for(const event of r.events)events[event.type]=(events[event.type]??0)+1;}}
 assert(['won','lost'].includes(s.phase));assert.deepEqual(e.replay(initial,commands),s);
 const ordinary=seed===42&&difficulty==='normal';if(ordinary){const slow=createRegionEngine({journey:true,camp:difficultyCamp(difficulty)});assert.deepEqual(slow.replay(slow.createRun({seed,banner:'builders'}),commands),s);}
 const row={difficulty,branch,seed,phase:s.phase,region:s.region.index,turns:s.journey.totalTurns+(s.phase==='won'?0:s.turn),food:s.resources.supplies,commands:commands.length,events,replayed:true,ordinaryCompared:ordinary};rows.push(row);console.log(JSON.stringify({difficulty,branch,seed,phase:s.phase,turns:row.turns}));
}
const output=new URL('../work/diversity/simulations.json',import.meta.url);fs.writeFileSync(output,JSON.stringify({ruleset:'journey.8',profileVersion:PROFILE_VERSION,seeds:[7,42],policy:'excellent',caravan:'builders',note:'12 cas ciblés, pas des taux humains ni une mesure causale face à journey.7',rows},null,2));
