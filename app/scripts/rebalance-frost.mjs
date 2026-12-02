import {variantEngine,source,play,save,measure,directCommand} from './lib/rebalance-experiments.mjs';
import {difficultyCamp} from '../src/content/v2/difficulties.js';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const factories={baseline:await variantEngine(),gel:await variantEngine('gel')},rows=[];
for(const row of source.rows.filter(r=>r.profile==='opportuniste'&&r.seed===7)){
 const index=row.events.find(e=>e.region==='highlands'&&e.type==='damage-requested'&&e.source==='main-wave')?.commandIndex;if(index==null)continue;
 const base=factories.baseline({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
 const initial=base.replay(base.createRun({seed:row.seed,banner:row.banner}),row.commands.slice(0,index));
 const stateId=createHash('sha256').update(JSON.stringify(initial)).digest('hex');
 for(const [variant,factory] of Object.entries(factories)){
  const e=factory({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
  const s=e.replay(e.createRun({seed:row.seed,banner:row.banner}),row.commands.slice(0,index));
  const r=e.dispatch(s,row.commands[index]);assert.equal(r.error,null);
  const hits=r.events.filter(e=>e.type==='damage'&&e.source==='main-wave');
  const onward=play(e,r.state,{route:row.route,command:directCommand,stopAtNextEntry:true});delete onward.state;
  rows.push({stateId,variant,route:row.route,difficulty:row.difficulty,seed:row.seed,banner:row.banner,
   prefix:row.commands.slice(0,index),command:row.commands[index],before:measure(s),after:measure(r.state),
   groups:s.objectives.filter(o=>o.attached.length).map(o=>({id:o.id,members:o.attached.map(c=>({id:c.id,hp:c.hp}))})),
   hits:hits.map(e=>({cardId:e.cardId,objectiveId:e.objectiveId,before:e.before,after:e.after})),waveExhaustions:hits.filter(e=>e.after===0).length,onward});
 }
}
save('frost-matched-waves',{targetBefore:'fragile',targetAfter:'robust',periodUnchanged:2,rows});console.log(rows.length+' single-wave and onward matched cases');
