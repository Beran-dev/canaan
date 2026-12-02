import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRegionEngine} from '../src/application/v2/createRegionEngine.js';
import {JourneySession} from '../src/application/v2/JourneySession.js';
import {difficultyCamp} from '../src/content/v2/difficulties.js';
import {JOURNEY_RULESET} from '../src/content/v2/journey.js';
import {ROOT,measure,save} from './lib/personality-experiments.mjs';
assert.equal(JOURNEY_RULESET,'canaan.v2.journey.11');
const rows=JSON.parse(fs.readFileSync(path.join(ROOT,'stable-72.json'))).rows.filter(r=>r.variant==='selected');
const fixtures=[],proof=[],decisions=[];let investment;
for(const row of rows){
 const e=createRegionEngine({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
 const initial=e.createRun({seed:row.seed,banner:row.banner});let s=initial,firstCamp;
 for(const [i,c] of row.commands.entries()){
  const r=e.dispatch(s,c);assert.equal(r.error,null);s=r.state;
  const prefix=row.commands.slice(0,i+1);
  if(!firstCamp&&s.phase==='camp')firstCamp=prefix;
  if(s.decision&&row.difficulty==='normal'){
   const kind=s.decision.title.includes('soins')?'heal':s.decision.options.some(o=>o.equipment?.amount===2)?'equip':null;
   if(kind&&!decisions.some(d=>d.kind===kind&&d.region===s.region.id)){
    const data={format:'canaan-region',version:1,rulesetId:initial.rulesetId,options:{seed:row.seed,banner:row.banner,difficulty:row.difficulty,config:{}},commands:prefix};
    const session=new JourneySession();session.restore(data);assert.deepEqual(session.getState(),s);decisions.push({kind,region:s.region.id,save:session.exportSave()});
    if(kind==='equip'&&s.region.id==='pass')investment=session.exportSave();
   }
  }
 }
 assert.deepEqual(measure(s),row.final);assert.deepEqual(e.replay(initial,row.commands),s);
 proof.push({route:row.route,difficulty:row.difficulty,profile:row.profile,final:measure(s),replayed:true});
 if(s.phase==='won'&&row.difficulty==='normal'&&!fixtures.some(f=>f.route===row.route)){
  const data={format:'canaan-region',version:1,rulesetId:initial.rulesetId,options:{seed:row.seed,banner:row.banner,difficulty:row.difficulty,config:{}},commands:row.commands};
  const session=new JourneySession();session.restore(data);fixtures.push({route:row.route,branch:row.route.split('/')[0],turns:s.journey.totalTurns,save:session.exportSave(),firstCamp});
 }
}
if(!investment){
 const old=JSON.parse(fs.readFileSync('app/tests/fixtures/v2-objectives-investment-journey10.json'));
 const session=new JourneySession(old.options);
 for(const c of old.commands){assert.equal(session.send(c).error,null);const s=session.getState();if(s.region.id==='pass'&&s.decision?.options.some(o=>o.equipment?.amount===2)){investment=session.exportSave();break;}}
}
assert(fixtures.length>=2);assert(investment);
fs.writeFileSync('app/tests/fixtures/v2-objectives-journeys.json',JSON.stringify(fixtures,null,2));
fs.writeFileSync('app/tests/fixtures/v2-objectives-investment.json',JSON.stringify(investment,null,2));
save('pending-decisions-journey11',{decisions});save('production-journey11-replay',{ruleset:JOURNEY_RULESET,checked:proof.length,proof});
console.log(`${proof.length} production replays, ${fixtures.length} journey fixtures, ${decisions.length} restored decisions`);
