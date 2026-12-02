import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {factory,ROOT,REPO,hash,measure,simulate,save,goalCommand,directCommand} from './lib/personality-experiments.mjs';
import {difficultyCamp} from '../src/content/v2/difficulties.js';
import {allMembers,assertUniqueCards} from '../src/domain/v2/zones.js';
import {regionalPlan} from './lib/regional-profiles.mjs';
const input=JSON.parse(fs.readFileSync(path.join(REPO,'app/work/objectives-rebalance-2026-10-29/stable-36.json'))).rows.filter(r=>r.variant==='gel');
const create=await factory();
const natural=[],seen=new Set();
for(const row of input){const e=create({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});let s=e.createRun({seed:row.seed,banner:row.banner});const prefix=[];
 for(const c of row.commands){const r=e.dispatch(s,c);assert.equal(r.error,null);s=r.state;prefix.push(c);if(c.type==='CHOOSE_ROUTE'||s.phase==='route-choice'){
  const key=hash(s);if(!seen.has(key)){natural.push({stateId:key,row:{route:row.route,difficulty:row.difficulty,seed:row.seed,banner:row.banner},prefix:[...prefix],state:s});seen.add(key);}
 }}
}
save('natural-states',{ruleset:'journey.10',states:natural});
function actor(goal,care=false,tag){let finished=false;return (e,s)=>{
 if(s.decision&&care){const a=s.decision.options.find(o=>o.approach?.id==='care');if(a)return {type:'CHOOSE_DECISION',decisionId:s.decision.id,optionId:a.id};}
 if(s.phase!=='playing')return regionalPlan(e,s,'opportuniste');
 if(tag&&s.region.preparations.includes(tag))finished=true;
 const target=s.objectives.find(o=>o.id===goal&&o.status==='active');
 if(!target&&s.region.remaining.some(o=>o.id===goal)&&!finished){
  const prep=s.objectives.find(o=>o.kind!=='main'&&!o.exceptional&&o.status==='active'&&o.rewards.some(r=>r.type==='preparation'));
  if(prep)return goalCommand(e,s,prep.id);
 }
 if(target&&!finished)return goalCommand(e,s,goal);
 return directCommand(e,s);
};}
const rows=[];
for(const [region,family,goal] of [['marsh','security','spring'],['oasis','recovery','quarry'],['ruins','investment','passage'],['canaan','timing','passage']]){
 const candidates=natural.filter(x=>x.state.region.id===region&&x.state.phase==='playing').sort((a,b)=>b.state.zones.burned.length-a.state.zones.burned.length).slice(0,2);
 const candidate=await factory(family);
 for(const origin of candidates)for(const condition of ['natural','wounded'])for(const variant of ['baseline',family])for(const strategy of ['direct','regional']){
  const f=variant==='baseline'?create:candidate,e=f({journey:true,camp:difficultyCamp(origin.row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
  let s=e.replay(e.createRun({seed:origin.row.seed,banner:origin.row.banner}),origin.prefix);
  if(condition==='wounded')for(const c of allMembers(s))if(c.hp>0)c.hp=Math.max(1,c.hp-2);
  assertUniqueCards(s);
  const initialId=hash({...s,rulesetId:'paired'}),r=simulate(e,s,{route:origin.row.route,stopNext:region!=='canaan',command:strategy==='direct'?directCommand:actor(goal,region==='oasis')});
  delete r.state;rows.push({region,variant,strategy,condition,manufactured:condition==='wounded',sourceStateId:origin.stateId,initialId,options:origin.row,...r});
  console.log(JSON.stringify({region,variant,strategy,condition,phase:r.final.phase,hp:r.final.hp,heal:r.healing,food:r.final.supplies}));
 }
}
save('regional-comparisons',{profileVersion:'regional.1 + goal interventions.3',rows});
