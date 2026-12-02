import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {factory,ROOT,hash,measure,simulate,save,directCommand} from './lib/personality-experiments.mjs';
import {regionalPlan} from './lib/regional-profiles.mjs';import {difficultyCamp} from '../src/content/v2/difficulties.js';import {allMembers,assertUniqueCards} from '../src/domain/v2/zones.js';
const states=JSON.parse(fs.readFileSync(path.join(ROOT,'natural-states.json'))).states.filter(s=>s.state.region.index===2&&s.state.phase==='route-choice');
states.sort((a,b)=>measure(b.state).hp-measure(a.state).hp);
const selected=[states.find(s=>s.state.region.id==='marsh'),states.find(s=>s.state.region.id==='pass')].filter(Boolean),rows=[];
for(const source of selected)for(const condition of ['natural','wounded'])for(const variant of ['baseline','selected'])for(const destination of ['oasis','ruins'])for(const strategy of ['direct','regional']){
 const f=await factory(variant),e=f({journey:true,camp:difficultyCamp(source.row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
 const baseline=await factory(),base=baseline({journey:true,camp:difficultyCamp(source.row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
 let parent=base.replay(base.createRun({seed:source.row.seed,banner:source.row.banner}),source.prefix);
 parent.rulesetId=e.createRun({seed:source.row.seed,banner:source.row.banner}).rulesetId;
 if(condition==='wounded')for(const c of allMembers(parent))if(c.hp>0)c.hp=Math.max(1,c.hp-2);
 assertUniqueCards(parent);const parentId=hash({...parent,rulesetId:'paired'}),c={type:'CHOOSE_ROUTE',regionId:destination},r=e.dispatch(parent,c);assert.equal(r.error,null);
 const route=source.state.region.id+'/'+destination;
 const result=simulate(e,r.state,{route,command:(e,s)=>s.region.id===destination?(strategy==='direct'?directCommand(e,s):regionalPlan(e,s,'opportuniste')):regionalPlan(e,s,'rapide')});
 delete result.state;rows.push({parentId,sourceStateId:source.stateId,condition,manufactured:condition==='wounded',variant,destination,strategy,route,options:source.row,entryCommand:c,...result});
 console.log(JSON.stringify({variant,destination,strategy,condition,phase:result.final.phase,hp:result.final.hp,healing:result.healing,uses:result.equipmentUses.length}));
}
save('bifurcation-selected',{profileVersion:'regional.1',pairedAtBorder:true,rows});
