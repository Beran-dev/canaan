import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {ROOT,variantEngine,save} from './lib/rebalance-experiments.mjs';
import {difficultyCamp} from '../src/content/v2/difficulties.js';
const data=JSON.parse(fs.readFileSync(path.join(ROOT,'protection.json'))),rows=[];
for(const row of data.rows){
 const factory=await variantEngine(row.variant),e=factory({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
 const source=data.states.find(s=>s.stateId===row.stateId);let s=e.replay(e.createRun({seed:row.seed,banner:row.banner}),source.prefix);
 const impacts=[];
 for(const [index,command] of row.commands.entries()){
  const r=e.dispatch(s,command);assert.equal(r.error,null);
  const enabled=s.region.preparations.length||r.events.some(e=>e.type==='preparation');
  if(enabled){
   const shadow=structuredClone(s),main=shadow.objectives[0];
   if(main.dangers?.entry)main.dangers.entry='__no-protection';
   if(main.dangers?.wave)for(const key of ['mainProtection','secondaryProtection','periodProtection'])main.dangers.wave[key]='__no-protection';
   if(main.dangers?.growth)main.dangers.growth.protection='__no-protection';
   const shadowResult=e.dispatch(shadow,command);assert.equal(shadowResult.error,null);
   const sum=events=>events.filter(e=>e.type==='damage').reduce((n,e)=>n+e.before-e.after,0);
   const incoming=events=>events.filter(e=>e.type==='damage-requested'&&['entry','main-wave'].includes(e.source)).reduce((n,e)=>n+e.amount,0);
   const delta=incoming(shadowResult.events)-incoming(r.events),hp=sum(shadowResult.events)-sum(r.events);
   if(delta||hp)impacts.push({commandIndex:index,turn:s.turn,incomingAvoided:delta,hpAvoided:hp});
  }
  s=r.state;
 }
 rows.push({stateId:row.stateId,region:row.region,difficulty:row.difficulty,seed:row.seed,variant:row.variant,strategy:row.strategy,
  preparations:row.preparations,incomingAvoided:impacts.reduce((n,r)=>n+r.incomingAvoided,0),hpAvoided:impacts.reduce((n,r)=>n+r.hpAvoided,0),impacts});
}
save('protection-prevention',{method:'Each accepted command is replayed from its actual preceding state with only the main protection links disabled. One-command shadow, never a cumulative alternative trajectory; no decision uses hidden information.',rows});console.log(rows.length+' command-journal protection audits');
