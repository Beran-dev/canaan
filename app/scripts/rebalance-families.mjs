import {createHash} from 'node:crypto';
import {variantEngine,source,play,save,measure,goalCommand,directCommand} from './lib/rebalance-experiments.mjs';
import {difficultyCamp} from '../src/content/v2/difficulties.js';
import {rebalancePlan} from './lib/rebalance-profiles.mjs';
import assert from 'node:assert/strict';
const family=process.argv.find(a=>a.startsWith('--family='))?.split('=')[1]??'protection';
const rows=[],states=[];
const hash=s=>createHash('sha256').update(JSON.stringify({...s,rulesetId:'paired'})).digest('hex');
function stateFrom(engine,row,id,{beforeExceptional=false}={}){
 let s=engine.createRun({seed:row.seed,banner:row.banner});const prefix=[];
 if(id===s.region.id&&!beforeExceptional)return {s,prefix};
 for(let i=0;i<row.commands.length;i++){
  if(beforeExceptional&&s.region.id===id&&row.commands[i].type==='ASSIGN'&&row.commands[i].objectiveId==='exceptional')return {s,prefix};
  const c=row.commands[i],r=engine.dispatch(s,c);assert.equal(r.error,null);s=r.state;prefix.push(c);
  if(!beforeExceptional&&s.region.id===id&&c.type==='CHOOSE_ROUTE')return {s,prefix};
 }return null;
}
function goalPolicy(goals){let pos=0;return (engine,s)=>{
 while(pos<goals.length){const goal=goals[pos];if(goal.startsWith('prep:')){const tag=goal.slice(5);if(s.region.preparations.includes(tag)){pos++;continue;}
  const o=s.objectives.find(o=>o.status==='active'&&o.rewards.some(r=>r.type==='preparation'&&r.tag===tag));
  if(!o){pos++;continue;}return goalCommand(engine,s,o.id);
 }
 if(goal==='guards'){
  if(s.region.preparations.includes('passage')){pos++;continue;}
  const o=s.objectives.find(o=>o.id==='passage'&&o.status==='active');
  if(o)return goalCommand(engine,s,'passage');
  if(s.region.remaining.some(o=>o.id==='passage'))return goalCommand(engine,s,'granary');
  pos++;continue;
 }
 if(!s.objectives.some(o=>o.id===goal&&o.status==='active')){pos++;continue;}
 return goalCommand(engine,s,goal);
 }return directCommand(engine,s);
 };}
const families={protection:['baseline','protection-namar','protection-sarel'],exceptional:['baseline','convoi','audience'],frost:['baseline','gel']};
const factories={};for(const v of families[family])factories[v]=await variantEngine(v);
const seedRows=source.rows.filter(r=>r.profile==='opportuniste'&&r.route==='marsh/oasis');
let cases=[];
if(family==='protection'){
 cases=seedRows.flatMap(row=>['salt-region','marsh'].map(id=>({row,id,strategies:id==='salt-region'?{direct:[],one:['prep:itineraire']}:{direct:[],one:['prep:itineraire'],several:['prep:ouvrage','prep:itineraire']}})));
}else if(family==='exceptional'){
 cases=seedRows.map(row=>({row,id:'salt-region',strategies:{direct:[],exceptional:['exceptional']}}));
 cases.push(...source.rows.filter(r=>r.profile==='opportuniste'&&r.events.some(e=>e.region==='canaan'&&e.type==='assigned'&&e.objectiveId==='exceptional')).map(row=>({row,id:'canaan',beforeExceptional:true,strategies:{direct:[],exceptional:['exceptional'],'guards-direct':['guards'],'guards-exceptional':['guards','exceptional']}})));
}else{
 cases=source.rows.filter(r=>r.profile==='opportuniste'&&r.seed===7).map(row=>({row,id:'highlands',strategies:{direct:[]}}));
}
for(const {row,id,strategies,beforeExceptional} of cases){
 const baseEngine=factories.baseline({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
 const found=stateFrom(baseEngine,row,id,{beforeExceptional});if(!found)continue;
 const stateId=hash(found.s);states.push({stateId,region:id,route:row.route,seed:row.seed,banner:row.banner,difficulty:row.difficulty,prefix:found.prefix,state:found.s});
 for(const [variant,create] of Object.entries(factories)){
  if(variant==='protection-namar'&&id!=='salt-region'||variant==='protection-sarel'&&id!=='marsh'||variant==='convoi'&&id!=='salt-region'||variant==='audience'&&id!=='canaan')continue;
  const e=create({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
  const initial=e.replay(e.createRun({seed:row.seed,banner:row.banner}),found.prefix);
  for(const [strategy,goals] of Object.entries(strategies)){
   const result=play(e,initial,{route:row.route,profile:'rapide',command:goalPolicy(goals),stopAtNextEntry:id!=='canaan',maxActions:300});
   const end=measure(result.state);const blockedEntry=result.final.region===id&&result.final.phase==='playing'&&!result.limit;
   if(blockedEntry)result.limit='action-limit';
   const hits=result.events.filter(e=>e.type==='damage');const rewards=result.events.filter(e=>['supplies','heal','equipped','recruited','threshold-reduced'].includes(e.type));
   const exIndex=result.events.findIndex(e=>e.type==='objective-completed'&&e.objectiveId==='exceptional');
   const exReplace=result.events.findIndex((e,i)=>i>exIndex&&e.type==='objective-replaced'&&e.previousId==='exceptional');
   const segment=exIndex<0?[]:result.events.slice(exIndex,exReplace+1);
   const info={stateId,region:id,route:row.route,seed:row.seed,banner:row.banner,difficulty:row.difficulty,variant,strategy,...result,
    actualReward:{supplies:segment.filter(e=>e.type==='supplies').reduce((n,e)=>n+e.after-e.before,0),healing:segment.filter(e=>e.type==='heal').reduce((n,e)=>n+e.after-e.before,0),equipment:segment.filter(e=>e.type==='equipped').length,reduction:segment.filter(e=>e.type==='threshold-reduced').reduce((n,e)=>n+e.before-e.after,0)},
    frost:hits.filter(e=>e.source==='main-wave'&&e.region==='highlands').map(e=>({cardId:e.cardId,before:e.before,after:e.after})),
    enteredNextRegion:result.final.region!==id,turnsInRegion:result.final.region!==id||result.final.phase==='won'?result.final.totalTurns-initial.journey.totalTurns:result.final.turn-initial.turn+1};
   delete info.state;rows.push(info);console.log(JSON.stringify({family,region:id,seed:row.seed,difficulty:row.difficulty,variant,strategy,outcome:result.outcome,turns:info.turnsInRegion,ex:result.exceptional}));
  }
 }
}
save(family,{family,profileVersion:'objectives.4 + goal interventions.2',states,rows});
