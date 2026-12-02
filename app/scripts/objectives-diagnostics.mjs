import { JOURNEY_RULESET as historicalRuleset } from '../src/content/v2/journey.js';
if(historicalRuleset!=='canaan.v2.journey.9')throw Error('Outil historique journey.9 : utiliser la référence conservée ou les scripts rebalance-*.mjs. Preuves non écrasées.');
import fs from 'node:fs';import assert from 'node:assert/strict';
import {createRegionEngine} from '../src/application/v2/createRegionEngine.js';
import {difficultyCamp} from '../src/content/v2/difficulties.js';
import {objectivePlan} from './lib/objectives-profiles.mjs';
import {excellentPlan} from './lib/player-profiles.mjs';
import {objectiveDomainValue} from '../src/domain/v2/modifiers.js';
const out=new URL('../work/objectives-refactor-2026-10-29/',import.meta.url),data=JSON.parse(fs.readFileSync(new URL('comparison-v2.json',out))),rows=[];
for(const difficulty of ['normal','hard','extreme'])for(const seed of [7,42,113])for(const investment of [false,true]){
 const e=createRegionEngine({journey:true,camp:difficultyCamp(difficulty),captureSnapshots:false}),initial=e.createRun({seed,banner:'builders'});let s=initial;const commands=[],events=[];
 while(!['won','lost','camp'].includes(s.phase)&&commands.length<160){
  const ex=s.objectives.find(o=>o.exceptional&&o.status==='active');let c;
  if(investment&&ex&&s.phase==='playing'&&!e.getReadyObjectives(s).some(o=>o.id===ex.id)){
   const cards=s.zones.hand.filter(c=>c.type==='minion'&&c.hp>0);const gap=(o)=>Math.min(8,objectiveDomainValue(s,o,'travail'))+Math.min(5,objectiveDomainValue(s,o,'science'));
   const card=cards.sort((a,b)=>gap({...ex,attached:[...ex.attached,b]})-gap({...ex,attached:[...ex.attached,a]}))[0];
   if(card&&gap({...ex,attached:[...ex.attached,card]})>gap(ex))c={type:'ASSIGN',cardId:card.id,objectiveId:ex.id};
   else {const power=excellentPlan(e,s)[0];c=power.type==='PLAY_POWER'?power:{type:'END_TURN'};}
  }else c=objectivePlan(e,s,'rapide');
  const r=e.dispatch(s,c);assert.equal(r.error,null);s=r.state;commands.push(c);events.push(...r.events);
 }
 assert.deepEqual(e.replay(initial,commands),s);rows.push({difficulty,seed,investment,phase:s.phase,turn:s.turn,food:s.resources.supplies,burned:s.zones.burned.length,completed:events.some(e=>e.type==='objective-completed'&&e.objectiveId==='exceptional'),equipment:events.filter(e=>e.type==='equipped').length,commands,events});
}
const canaan=[];
for(const row of data.rows.filter(r=>r.profile==='opportuniste'&&r.events.some(e=>e.region==='canaan'&&e.type==='assigned'&&e.objectiveId==='exceptional'))){
 const index=row.events.find(e=>e.region==='canaan'&&e.type==='assigned'&&e.objectiveId==='exceptional').commandIndex;
 const e=createRegionEngine({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false}),initial=e.createRun({seed:row.seed,banner:row.banner});let s=e.replay(initial,row.commands.slice(0,index));const before={turn:s.turn,food:s.resources.supplies,threshold:s.objectives[0].condition.amount};const commands=[];
 while(!['won','lost'].includes(s.phase)&&commands.length<160){const c=objectivePlan(e,s,'rapide'),r=e.dispatch(s,c);assert.equal(r.error,null);s=r.state;commands.push(c);}
 canaan.push({route:row.route,difficulty:row.difficulty,seed:row.seed,banner:row.banner,start:before,invest:{phase:row.phase,turn:row.final.turn,food:row.final.food},direct:{phase:s.phase,turn:s.turn,food:s.resources.supplies},prefix:row.commands.slice(0,index),commands});
}
fs.writeFileSync(new URL('diagnostics.json',out),JSON.stringify({namar:rows,canaan},null,2));console.log(JSON.stringify({namar:rows.map(r=>({difficulty:r.difficulty,seed:r.seed,investment:r.investment,phase:r.phase,turn:r.turn,completed:r.completed})),canaan},null,2));
