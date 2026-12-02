import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {allMembers} from '../../src/domain/v2/zones.js';
import {totalValue,objectiveDomainValue,powerCost} from '../../src/domain/v2/modifiers.js';
import {excellentPlan} from './player-profiles.mjs';
import {rebalancePlan} from './rebalance-profiles.mjs';
export const ROOT=path.resolve('app/work/objectives-rebalance-2026-10-29');
fs.mkdirSync(ROOT,{recursive:true});
export const source=JSON.parse(fs.readFileSync('app/work/objectives-refactor-2026-10-29/comparison-v2.json'));
export async function variantEngine(name='baseline') {
 const root=path.join(ROOT,'engines',name);
 if(!fs.existsSync(root)){
  const frozen=path.join(ROOT,'engines/baseline/src');
  if(name==='baseline'&&!fs.readFileSync('app/src/content/v2/journey.js','utf8').includes('canaan.v2.journey.9'))throw Error('Référence journey.9 absente : restaurer engines/baseline depuis les preuves ; ne pas recréer une comparaison historique avec les règles courantes.');
  fs.mkdirSync(root,{recursive:true});fs.cpSync(name==='baseline'?'app/src':frozen,path.join(root,'src'),{recursive:true});fs.writeFileSync(path.join(root,'package.json'),'{"type":"module"}');
  const file=path.join(root,'src/content/v2/objectives-refactor.js');let s=fs.readFileSync(file,'utf8');
  const changes={
   'protection-namar': ["get('stelae').condition=all(d('guerre',4),d('science',3))","get('stelae').condition=all(d('guerre',3),d('science',2))"],
   'protection-sarel': ["case 'stelae':o.condition=d('science',r.id==='canaan'?7:r.id==='oasis'?7:6)","case 'stelae':o.condition=d('science',r.id==='marsh'?4:r.id==='canaan'?7:r.id==='oasis'?7:6)"],
   'convoi': ["all(d('travail',8),d('science',5),{type:'members',min:3})","all(d('travail',6),d('science',4),{type:'members',min:3})"],
   'audience': ["all(d('science',9),d('travail',7),{type:'members',min:3})","all(d('science',7),d('travail',6),{type:'members',min:3})"],
   'gel': ["highlands:{threshold:21,entry:'passage',wave:{period:2,target:'fragile'","highlands:{threshold:21,entry:'passage',wave:{period:2,target:'robust'"],
  };
  if(changes[name]){const [a,b]=changes[name];assert(s.includes(a),name);s=s.replace(a,b);fs.writeFileSync(file,s);}
  const journey=path.join(root,'src/content/v2/journey.js');fs.writeFileSync(journey,fs.readFileSync(journey,'utf8').replace(/canaan\.v2\.journey\.9(?:\.experiment-[a-z-]+)?/,`canaan.v2.journey.9.experiment-${name}`));
 }
 const {createRegionEngine}=await import(pathToFileURL(path.join(root,'src/application/v2/createRegionEngine.js')));
 return createRegionEngine;
}
export function measure(s){return {region:s.region.id,phase:s.phase,turn:s.turn,totalTurns:s.journey.totalTurns,
 supplies:s.resources.supplies,hp:allMembers(s).reduce((n,c)=>n+c.hp,0),
 members:allMembers(s).filter(c=>c.hp>0).map(c=>({id:c.id,hp:c.hp,equipment:c.equipment??null})),
 exhausted:s.zones.exhausted.filter(c=>c.type==='minion').length,burned:s.zones.burned.filter(c=>c.type==='minion').length,
 preparations:[...s.region.preparations],threshold:s.objectives[0].condition.amount,
 influence:s.objectives[0].attached.reduce((n,c)=>n+totalValue(s,c),0)};}
function ratio(s,o,c=o.condition){
 if(c.type==='all')return c.rules.reduce((n,r)=>n+ratio(s,o,r),0)/c.rules.length;
 if(c.type==='any')return Math.max(...c.rules.map(r=>ratio(s,o,r)));
 if(c.type==='hold')return ratio(s,o,c.rule);
 if(c.type==='domain')return Math.min(1,objectiveDomainValue(s,o,c.domain)/c.amount);
 if(c.type==='total')return Math.min(1,o.attached.reduce((n,c)=>n+totalValue(s,c),0)/c.amount);
 if(c.type==='members')return Math.min(1,o.attached.length/c.min);
 if(c.type==='hp')return Math.min(1,o.attached.reduce((n,c)=>n+c.hp,0)/c.amount);
 return 0;
}
/** An intervention chooses a goal, but obtains it using ordinary public commands. */
export function goalCommand(engine,s,objectiveId){
 if(s.decision||s.phase==='camp')return excellentPlan(engine,s)[0];
 if(engine.getReadyObjectives(s).length||engine.evaluate(s,s.objectives[0]))return {type:'END_TURN'};
 const o=s.objectives.find(o=>o.id===objectiveId&&o.status==='active');
 if(!o)return rebalancePlan(engine,s,'rapide');
 const hand=s.zones.hand.filter(c=>c.type==='minion'&&c.hp>0),before=ratio(s,o);
 const ranked=hand.map(c=>({c,score:ratio(s,{...o,attached:[...o.attached,c]})-before})).sort((a,b)=>b.score-a.score||b.c.hp-a.c.hp);
 if(ranked[0]?.score>0)return {type:'ASSIGN',cardId:ranked[0].c.id,objectiveId:o.id};
 for(const c of s.zones.hand.filter(c=>c.type==='power'&&c.effects[0].type==='boost'&&powerCost(s,c,o.id)<=s.resources.command)){
  const copy={...s,modifiers:[...s.modifiers,...o.attached.map(m=>({cardId:m.id,domain:c.effects[0].domain,amount:c.effects[0].amount}))]};
  if(o.attached.length&&ratio(copy,o)>before)return {type:'PLAY_POWER',cardId:c.id,objectiveId:o.id};
 }
 const command=rebalancePlan(engine,s,'rapide');
 return command.type==='PLAY_POWER'?command:{type:'END_TURN'};
}
export function play(engine,initial,options={}){
 let s=structuredClone(initial);const commands=[],events=[],decisions=[],regionId=s.region.id;
 let limit=null;const start=Date.now();
 while(!['won','lost'].includes(s.phase)&&commands.length<(options.maxActions??350)){
  if(Date.now()-start>45000){limit='time-limit';break;}
  if(options.stopAtRegionExit&&s.region.id===regionId&&s.phase==='camp')break;
  if(options.stopAtNextEntry&&s.region.id!==regionId)break;
  const c=s.phase==='route-choice'?{type:'CHOOSE_ROUTE',regionId:[...options.route.split('/'),'highlands','canaan'][s.region.index-1]}:options.command?options.command(engine,s):rebalancePlan(engine,s,options.profile??'opportuniste');
  const r=engine.dispatch(s,c);if(r.error)throw Error(JSON.stringify({c,error:r.error}));
  if(options.note)decisions.push({commandIndex:commands.length,region:s.region.id,turn:s.turn,...options.note(s,c)});
  events.push(...r.events.map(v=>({...v,region:s.region.id,turn:s.turn,commandIndex:commands.length})));commands.push(c);s=r.state;
 }
 if(!['won','lost'].includes(s.phase) && !(options.stopAtRegionExit && s.phase==='camp') && !(options.stopAtNextEntry && s.region.id!==regionId) && commands.length>=(options.maxActions??350))limit='action-limit';
 assert.deepEqual(engine.replay(initial,commands),s);
 return {initial:measure(initial),final:measure(s),state:s,commands,events,decisions,limit,
  outcome:limit??(s.phase==='won'?'victory':s.phase==='lost'?`defeat:${s.defeatReason}`:s.phase==='camp'?'region-completed':'next-region'),
  damage:events.filter(e=>e.type==='damage').reduce((n,e)=>n+e.before-e.after,0),
  exhaustions:events.filter(e=>e.type==='exhausted').length,losses:events.filter(e=>e.type==='burned').length,
  preparations:events.filter(e=>e.type==='preparation').map(e=>({tag:e.tag,turn:e.turn,commandIndex:e.commandIndex})),
  exceptional:events.filter(e=>e.type==='objective-completed'&&e.objectiveId==='exceptional').length};
}
export function save(name,data){fs.writeFileSync(path.join(ROOT,name+'.json'),JSON.stringify(data,null,2));}

export function directCommand(engine,s){
 const view=s.phase==='playing'?{...s,objectives:s.objectives.filter(o=>o.kind==='main')}:s;
 return rebalancePlan(engine,view,'rapide');
}
