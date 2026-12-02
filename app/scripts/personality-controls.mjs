import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {factory,ROOT,measure,simulate,save,goalCommand,directCommand} from './lib/personality-experiments.mjs';
import {difficultyCamp} from '../src/content/v2/difficulties.js';import {allMembers,assertUniqueCards} from '../src/domain/v2/zones.js';import {regionalPlan} from './lib/regional-profiles.mjs';
const states=JSON.parse(fs.readFileSync(path.join(ROOT,'natural-states.json'))).states;
const create=await factory(),rows=[];
function prepActor(tags){return (e,s)=>{
 if(s.phase!=='playing')return regionalPlan(e,s,'prudent');
 for(const tag of tags)if(!s.region.preparations.includes(tag)){const o=s.objectives.find(o=>o.status==='active'&&o.rewards.some(r=>r.type==='preparation'&&r.tag===tag));if(o)return goalCommand(e,s,o.id);}
 return directCommand(e,s);
};}
for(const region of ['salt-region','pass','highlands']){
 const origin=states.filter(s=>s.state.region.id===region&&s.state.phase==='playing').sort((a,b)=>measure(b.state).hp-measure(a.state).hp)[0];
 for(const condition of ['natural','wounded'])for(const strategy of region==='salt-region'?['direct','convoi']:['direct','one','both'])for(const gear of region==='highlands'?['kept','removed']:['kept']){
 const options=origin?.row??{seed:42,banner:'watchers',difficulty:'normal',route:'pass/oasis'},e=create({journey:true,camp:difficultyCamp(options.difficulty),captureSnapshots:false,protectEvaluationInputs:false});let s=origin?e.replay(e.createRun({seed:options.seed,banner:options.banner}),origin.prefix):e.createRun({seed:options.seed,banner:options.banner});
 if(condition==='wounded')for(const c of allMembers(s))if(c.hp>0)c.hp=Math.max(1,c.hp-2);
 if(gear==='removed'){for(const c of allMembers(s))delete c.equipment;s.modifiers=s.modifiers.filter(m=>m.source!=='equipment');}
 assertUniqueCards(s);
 const command=strategy==='direct'?directCommand:strategy==='convoi'?((e,s)=>s.objectives.some(o=>o.exceptional&&o.status==='active')?goalCommand(e,s,'exceptional'):directCommand(e,s)):prepActor(strategy==='one'?['passage']:['passage','ouvrage']);
 const result=simulate(e,s,{route:options.route,stopNext:true,command});delete result.state;rows.push({region,condition,strategy,gear,manufactured:condition==='wounded'||gear==='removed',options,...result});
 }
}
save('controls',{profileVersion:'goal interventions.3',rows});console.log(rows.length+' regional control cases');
