import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {ROOT,variantEngine,source,play,save,measure} from './lib/rebalance-experiments.mjs';
import {difficultyCamp} from '../src/content/v2/difficulties.js';
const baseline=await variantEngine(),candidate=await variantEngine('gel'),policy=JSON.parse(fs.readFileSync(path.join(ROOT,'policy-objectives.4-seed42.json'))).rows;
const rows=[];
for(const row of source.rows.filter(r=>r.seed===42)){
 const r0=row.profile==='opportuniste'?policy.find(r=>r.profileVersion==='objectives.4'&&r.route===row.route&&r.difficulty===row.difficulty):row;
 const commands=r0.commands,base=baseline({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
 const s=base.replay(base.createRun({seed:row.seed,banner:row.banner}),commands);
 const before={variant:'baseline',profile:row.profile,route:row.route,difficulty:row.difficulty,seed:row.seed,banner:row.banner,commands,final:measure(s),events:r0.events,limit:r0.limit??null};
 const e=candidate({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false}),initial=e.createRun({seed:row.seed,banner:row.banner});
 const result=play(e,initial,{route:row.route,profile:row.profile,maxActions:500});
 if(row.difficulty==='normal'){const ordinary=candidate({journey:true,camp:difficultyCamp(row.difficulty)});assert.deepEqual(ordinary.replay(ordinary.createRun({seed:row.seed,banner:row.banner}),result.commands),result.state);}
 delete result.state;const after={variant:'gel',profile:row.profile,route:row.route,difficulty:row.difficulty,seed:row.seed,banner:row.banner,...result};rows.push(before,after);
 console.log(JSON.stringify({route:row.route,difficulty:row.difficulty,profile:row.profile,before:before.final.phase,after:after.final.phase,burned:[before.final.burned,after.final.burned],hp:[before.final.hp,after.final.hp]}));
}
save('stable-36',{profileVersion:'objectives.4',seed:42,banner:'watchers',note:'36 new candidate voyages; 36 paired baseline journals reused/replayed, including 12 new baseline opportunist voyages from the policy phase. One seed-banner pair, not a banner or difficulty ranking.',rows});
