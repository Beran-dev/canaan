import fs from 'node:fs';import path from 'node:path';import {factory,ROOT,measure,simulate,save,goalCommand,directCommand} from './lib/personality-experiments.mjs';
import {difficultyCamp} from '../src/content/v2/difficulties.js';import {regionalPlan} from './lib/regional-profiles.mjs';
const states=JSON.parse(fs.readFileSync(path.join(ROOT,'natural-states.json'))).states.filter(s=>s.state.region.id==='canaan'&&s.state.phase==='playing');
states.sort((a,b)=>measure(a.state).supplies-measure(b.state).supplies);const selected=[states[0],states[1],states.at(-2),states.at(-1)];
const rows=[];
for(const source of selected)for(const variant of ['baseline','timing-value'])for(const strategy of ['direct','guards','itinerary','itinerary-guards']){
 const create=await factory(variant),e=create({journey:true,camp:difficultyCamp(source.row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});const s=e.replay(e.createRun({seed:source.row.seed,banner:source.row.banner}),source.prefix);
 let done=false;
 const command=(e,s)=>{
  if(s.phase!=='playing')return regionalPlan(e,s,'prudent');
  if(strategy.includes('itinerary')&&!s.region.preparations.includes('itineraire')){
   const o=s.objectives.find(o=>o.status==='active'&&o.rewards.some(r=>r.type==='preparation'&&r.tag==='itineraire'));if(o)return goalCommand(e,s,o.id);
  }
  if(strategy.includes('guards')&&!done){const p=s.objectives.find(o=>o.id==='passage'&&o.status==='active');if(p)return goalCommand(e,s,'passage');if(s.region.remaining.some(o=>o.id==='passage'))return goalCommand(e,s,'granary');done=true;}
  return directCommand(e,s);
 };
 const result=simulate(e,s,{route:source.row.route,command});delete result.state;rows.push({sourceStateId:source.stateId,options:source.row,variant,strategy,...result});
}
save('final-value',{rows});console.log(rows.map(r=>[r.variant,r.strategy,r.initial.supplies,r.outcome,r.final.turn]));
