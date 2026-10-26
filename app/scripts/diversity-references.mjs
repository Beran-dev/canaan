import fs from 'node:fs';
import {createRegionEngine} from '../src/application/v2/createRegionEngine.js';
import {excellentPlan} from './lib/player-profiles.mjs';
const rows=[];
for(const branch of ['marsh','pass']){
 const e=createRegionEngine({journey:true,captureSnapshots:false,protectEvaluationInputs:false});const options={seed:42,banner:'builders'};let s=e.createRun(options);const commands=[];let firstCamp=[];
 while(!['won','lost'].includes(s.phase)&&commands.length<500){
 const batch=s.phase==='route-choice'?[{type:'CHOOSE_ROUTE',regionId:[branch,branch==='marsh'?'oasis':'ruins','highlands','canaan'][s.region.index-1]}]:excellentPlan(e,s);
 for(const c of batch){const r=e.dispatch(s,c);if(r.error)throw Error(JSON.stringify({phase:s.phase,c,error:r.error}));s=r.state;commands.push(c);if(s.phase==='camp'&&s.region.index===1&&!firstCamp.length)firstCamp=structuredClone(commands);}
 }
 rows.push({branch,phase:s.phase,turns:s.journey.totalTurns,firstCamp,save:{format:'canaan-region',version:1,rulesetId:s.rulesetId,options,commands}});
 console.log(JSON.stringify({branch,phase:s.phase,turns:s.journey.totalTurns,commands:commands.length}));
}
fs.mkdirSync(new URL('../work/diversity/',import.meta.url),{recursive:true});fs.writeFileSync(new URL('../work/diversity/references.json',import.meta.url),JSON.stringify(rows,null,2));
