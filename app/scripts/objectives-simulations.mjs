import { JOURNEY_RULESET as historicalRuleset } from '../src/content/v2/journey.js';
if(historicalRuleset!=='canaan.v2.journey.9')throw Error('Outil historique journey.9 : utiliser la référence conservée ou les scripts rebalance-*.mjs. Preuves non écrasées.');
import fs from 'node:fs';import assert from 'node:assert/strict';
import {createRegionEngine} from '../src/application/v2/createRegionEngine.js';
import {difficultyCamp} from '../src/content/v2/difficulties.js';
import {JOURNEY_RULESET,JOURNEY_REGIONS} from '../src/content/v2/journey.js';
import {objectivePlan as currentPlan,OBJECTIVE_PROFILE_VERSION as currentVersion} from './lib/objectives-profiles.mjs';
import {objectivePlan as firstPlan,OBJECTIVE_PROFILE_VERSION as firstVersion} from './lib/objectives-profiles-v1.mjs';
const firstPolicy=process.argv.includes('--first-policy');
const objectivePlan=firstPolicy?firstPlan:currentPlan,OBJECTIVE_PROFILE_VERSION=firstPolicy?firstVersion:currentVersion;
import {locations,allMembers} from '../src/domain/v2/zones.js';
const pilot=process.argv.includes('--pilot');const out=new URL('../work/objectives-refactor-2026-10-29/',import.meta.url);fs.mkdirSync(out,{recursive:true});
const rows=[];const routes=[['marsh','oasis'],['marsh','ruins'],['pass','oasis'],['pass','ruins']];
for(const route of routes)for(const difficulty of ['normal','hard','extreme'])for(const profile of pilot?['opportuniste']:['rapide','prudent','opportuniste'])for(const [seed,banner] of pilot?[[42,'builders']]:[[7,'builders'],[42,'watchers'],[113,'conquerors']]){
 const e=createRegionEngine({journey:true,camp:difficultyCamp(difficulty),captureSnapshots:false,protectEvaluationInputs:false}),initial=e.createRun({seed,banner});let s=initial;
 const commands=[],events=[],regions=[];let error=null;const started=Date.now();
 const measure=()=>({region:s.region.id,turn:s.turn,food:s.resources.supplies,hp:allMembers(s).reduce((n,c)=>n+c.hp,0),exhausted:s.zones.exhausted.filter(c=>c.type==='minion').length,burned:s.zones.burned.filter(c=>c.type==='minion').length,preparations:[...s.region.preparations],equipment:allMembers(s).filter(c=>c.equipment).map(c=>({id:c.id,...c.equipment})),threshold:s.objectives.find(o=>o.kind==='main').condition.amount,influence:s.objectives.find(o=>o.kind==='main').attached.reduce((n,c)=>n+Object.values(c.domains).reduce((a,b)=>a+b,0),0)});
 regions.push({entry:measure()});
 while(!['won','lost'].includes(s.phase)&&commands.length<500&&Date.now()-started<60000){
 const c=s.phase==='route-choice'?{type:'CHOOSE_ROUTE',regionId:[...route,'highlands','canaan'][s.region.index-1]}:objectivePlan(e,s,profile);
 const before=measure();const r=e.dispatch(s,c);if(r.error){error={command:c,message:r.error};break;}s=r.state;commands.push(c);events.push(...r.events.map(v=>({...v,region:before.region,turn:before.turn,commandIndex:commands.length-1})));
 if(s.phase==='camp'||s.phase==='won'||s.phase==='lost')regions.at(-1).exit=measure();
 if(c.type==='CHOOSE_ROUTE')regions.push({entry:measure()});
 }
 const outcome=error?'simulation-error':s.phase==='won'?'victory':s.phase==='lost'?`defeat:${s.lossReason??s.reason??events.findLast(e=>e.type==='defeat')?.reason??'unknown'}`:Date.now()-started>=60000?'time-limit':'action-limit';
 assert.deepEqual(e.replay(initial,commands),s);const ordinary=pilot||seed===7;
 if(ordinary){const slow=createRegionEngine({journey:true,camp:difficultyCamp(difficulty)});assert.deepEqual(slow.replay(slow.createRun({seed,banner}),commands),s);}
 const row={route:route.join('/'),difficulty,profile,seed,banner,outcome,phase:s.phase,error,turns:s.journey.totalTurns+(s.phase==='won'?0:s.turn),commands,events,regions,final:measure(),ordinaryCompared:ordinary,replayed:true,elapsedMs:Date.now()-started};rows.push(row);console.log(JSON.stringify({route:row.route,difficulty,profile,seed,outcome,turns:row.turns}));
}
const name=(pilot?'pilot':'comparison')+(firstPolicy?'-v1':'-v2');fs.writeFileSync(new URL(name+'.json',out),JSON.stringify({ruleset:JOURNEY_RULESET,profileVersion:OBJECTIVE_PROFILE_VERSION,rows},null,2));
const summary=['# Simulations des objectifs',`Règles ${JOURNEY_RULESET}, profils ${OBJECTIVE_PROFILE_VERSION}. ${rows.length} voyages ; aucune estimation de victoire humaine.`, '| Profil | Cas | Victoires | Tours moyens | Limites/erreurs |','|---|---:|---:|---:|---:|'];
for(const p of [...new Set(rows.map(r=>r.profile))]){const a=rows.filter(r=>r.profile===p);summary.push(`| ${p} | ${a.length} | ${a.filter(r=>r.phase==='won').length} | ${(a.reduce((n,r)=>n+r.turns,0)/a.length).toFixed(1)} | ${a.filter(r=>!['won','lost'].includes(r.phase)).length} |`);}
fs.writeFileSync(new URL(name+'.md',out),summary.join('\n')+'\n');
// Explicit catalogue disposition, generated from executed definitions rather than stale prose.
fs.writeFileSync(new URL('catalogue.json',out),JSON.stringify(JOURNEY_REGIONS,null,2));
