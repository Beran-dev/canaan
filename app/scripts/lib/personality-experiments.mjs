import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
import {rebalancePlan} from './rebalance-profiles.mjs';
import {regionalPlan} from './regional-profiles.mjs';import {goalCommand,directCommand} from './rebalance-experiments.mjs';
import {allMembers,assertUniqueCards} from '../../src/domain/v2/zones.js';
export const REPO=fileURLToPath(new URL('../../../',import.meta.url));
export const ROOT=path.join(REPO,'app/work/region-personalities-2026-10-29');
export async function factory(name='baseline'){
 const target=path.join(ROOT,'engines',name);
 if(!fs.existsSync(target)){
  fs.mkdirSync(target,{recursive:true});fs.cpSync(path.join(ROOT,'reference/src'),path.join(target,'src'),{recursive:true});fs.writeFileSync(path.join(target,'package.json'),'{"type":"module"}');
  let journey=fs.readFileSync(path.join(target,'src/content/v2/journey.js'),'utf8');
  if(name!=='baseline'){
   fs.copyFileSync(path.join(REPO,'app/src/content/v2/regional-personalities.js'),path.join(target,'src/content/v2/regional-personalities.js'));
   journey="import {applyRegionalPersonality} from './regional-personalities.js';\n"+journey.replace('refactorObjectives(diversifyRegion(region))] ',`applyRegionalPersonality(refactorObjectives(diversifyRegion(region)), '${name}')] `);
   const original='refactorObjectives(diversifyRegion(region))]';
   if(journey.includes(original))journey=journey.replace(original,`applyRegionalPersonality(refactorObjectives(diversifyRegion(region)), '${name}')]`);
   assert(journey.includes('applyRegionalPersonality(refactorObjectives'));
  }
  journey=journey.replace('canaan.v2.journey.10',`canaan.v2.journey.10.personality-${name}`);fs.writeFileSync(path.join(target,'src/content/v2/journey.js'),journey);
 }
 return (await import(pathToFileURL(path.join(target,'src/application/v2/createRegionEngine.js')))).createRegionEngine;
}
export const hash=s=>createHash('sha256').update(JSON.stringify(s)).digest('hex');
export function measure(s){const members=allMembers(s);return {region:s.region.id,phase:s.phase,turn:s.turn,totalTurns:s.journey.totalTurns,supplies:s.resources.supplies,
 hp:members.reduce((n,c)=>n+c.hp,0),missingHp:members.reduce((n,c)=>n+c.maxHp-c.hp,0),living:members.filter(c=>c.hp>0).length,
 burned:s.zones.burned.filter(c=>c.type==='minion').length,exhausted:s.zones.exhausted.filter(c=>c.type==='minion').length,
 preparations:[...s.region.preparations],threshold:s.objectives[0].condition.amount,
 equipment:members.filter(c=>c.equipment).map(c=>({cardId:c.id,...c.equipment})),members:members.map(c=>({id:c.id,hp:c.hp,maxHp:c.maxHp,domains:c.domains,equipment:c.equipment??null}))};}
export function simulate(engine,initial,{route='marsh/oasis',profile='opportuniste',command,stopNext=false,maxActions=400}={}){
 let s=structuredClone(initial);const events=[],commands=[],equipmentUses=[],stages=[{entry:measure(s)}],initialRegion=s.region.id;let limit=null;const start=Date.now();
 while(!['won','lost'].includes(s.phase)&&commands.length<maxActions){
  if(Date.now()-start>60000){limit='time-limit';break;}
  if(stopNext&&s.region.id!==initialRegion)break;
  const c=s.phase==='route-choice'?{type:'CHOOSE_ROUTE',regionId:[...route.split('/'),'highlands','canaan'][s.region.index-1]}:command?command(engine,s):regionalPlan(engine,s,profile);
  const result=engine.dispatch(s,c);assert.equal(result.error,null,JSON.stringify(c));assertUniqueCards(result.state);
  for(const event of result.events.filter(e=>e.type==='assigned')){
   const card=allMembers(result.state).find(c=>c.id===event.cardId),objective=result.state.objectives.find(o=>o.id===event.objectiveId);
   if(card?.equipment&&objective){const without={...result.state,modifiers:result.state.modifiers.filter(m=>!(m.source==='equipment'&&m.cardId===card.id))};
    equipmentUses.push({region:s.region.id,cardId:card.id,objectiveId:objective.id,equipment:card.equipment,madeReady:engine.evaluate(result.state,objective)&&!engine.evaluate(without,objective)});
   }
  }
  events.push(...result.events.map(e=>({...e,region:s.region.id,regionalTurn:s.turn,commandIndex:commands.length})));commands.push(c);s=result.state;
  if(s.phase==='camp'||['won','lost'].includes(s.phase))stages.at(-1).exit=measure(s);
  if(c.type==='CHOOSE_ROUTE')stages.push({entry:measure(s)});
 }
 if(!['won','lost'].includes(s.phase)&&!(stopNext&&s.region.id!==initialRegion)&&commands.length>=maxActions)limit='action-limit';
 assert.deepEqual(engine.replay(initial,commands),s);
 return {initial:measure(initial),final:measure(s),state:s,events,commands,equipmentUses,stages,limit,outcome:limit??(s.phase==='won'?'victory':s.phase==='lost'?`defeat:${s.defeatReason}`:'next-region'),
  healing:events.filter(e=>e.type==='heal').reduce((n,e)=>n+e.after-e.before,0),damage:events.filter(e=>e.type==='damage').reduce((n,e)=>n+e.before-e.after,0),
  exhaustions:events.filter(e=>e.type==='exhausted').length,famineLosses:events.filter(e=>e.type==='burned').length};
}
export {goalCommand,directCommand};
export function save(name,value){fs.writeFileSync(path.join(ROOT,name+'.json'),JSON.stringify(value,null,2));}
