import {variantEngine,source,play,save} from './lib/rebalance-experiments.mjs';
import {difficultyCamp} from '../src/content/v2/difficulties.js';
import {objectivePlan} from './lib/objectives-profiles.mjs';
import {investmentForecast,REBALANCE_PROFILE_VERSION} from './lib/rebalance-profiles.mjs';
import assert from 'node:assert/strict';
const create=await variantEngine(),rows=[];const selectedSeed=Number(process.argv.find(a=>a.startsWith('--seed='))?.split('=')[1]??7);
for(const row of source.rows.filter(r=>r.profile==='opportuniste'&&r.seed===selectedSeed))for(const version of ['objectives.2',REBALANCE_PROFILE_VERSION]){
 const e=create({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
 const initial=e.createRun({seed:row.seed,banner:row.banner});
 const r=play(e,initial,{route:row.route,profile:'opportuniste',...(version==='objectives.2'?{command:(e,s)=>objectivePlan(e,s,'opportuniste')}:{note:(s)=>investmentForecast(s)})});
 if(version==='objectives.2'){assert.equal(r.final.phase,row.phase);assert.equal(r.final.supplies,row.final.food);}
 if(row.difficulty==='normal'&&version===REBALANCE_PROFILE_VERSION){const ordinary=create({journey:true,camp:difficultyCamp(row.difficulty)});assert.deepEqual(ordinary.replay(ordinary.createRun({seed:row.seed,banner:row.banner}),r.commands),r.state);}
 delete r.state;rows.push({route:row.route,difficulty:row.difficulty,seed:row.seed,banner:row.banner,profileVersion:version,...r});console.log(JSON.stringify({route:row.route,difficulty:row.difficulty,version,outcome:r.outcome,turns:r.final.totalTurns+(r.final.phase==='won'?0:r.final.turn),exceptional:r.exceptional}));
}
save('policy-'+REBALANCE_PROFILE_VERSION+'-seed'+selectedSeed,{rules:'canaan.v2.journey.9.experiment-baseline',rows});
