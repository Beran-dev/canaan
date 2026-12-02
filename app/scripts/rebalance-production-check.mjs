import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {JourneySession} from '../src/application/v2/JourneySession.js';
import {createRegionEngine} from '../src/application/v2/createRegionEngine.js';
import {difficultyCamp} from '../src/content/v2/difficulties.js';
import {ROOT,measure,save} from './lib/rebalance-experiments.mjs';
import {JOURNEY_RULESET} from '../src/content/v2/journey.js';
assert.equal(JOURNEY_RULESET,'canaan.v2.journey.10','Historical script: do not overwrite journey.10 evidence or fixtures');
const rows=JSON.parse(fs.readFileSync(path.join(ROOT,'stable-36.json'))).rows.filter(r=>r.variant==='gel'),fixtures=[],proof=[];
for(const row of rows){
 const e=createRegionEngine({journey:true,camp:difficultyCamp(row.difficulty),captureSnapshots:false,protectEvaluationInputs:false});
 const initial=e.createRun({seed:row.seed,banner:row.banner});let s=initial;let firstCamp;
 const stages=[];
 for(const [index,c] of row.commands.entries()){const r=e.dispatch(s,c);assert.equal(r.error,null);s=r.state;if(!firstCamp&&s.phase==='camp')firstCamp=row.commands.slice(0,index+1);if(c.type==='CHOOSE_ROUTE')stages.push(measure(s));}
 assert.deepEqual(measure(s),row.final);assert.deepEqual(e.replay(initial,row.commands),s);
 proof.push({route:row.route,difficulty:row.difficulty,profile:row.profile,ruleset:initial.rulesetId,replayed:true,stages,final:measure(s)});
 if(s.phase==='won'&&row.difficulty==='normal'&&row.profile==='rapide'){
  const save={format:'canaan-region',version:1,rulesetId:initial.rulesetId,options:{seed:row.seed,banner:row.banner,difficulty:row.difficulty,config:{}},commands:row.commands};
  const session=new JourneySession();session.restore(save);assert.equal(session.getState().phase,'won');fixtures.push({route:row.route,branch:row.route.split('/')[0],turns:s.journey.totalTurns,save:session.exportSave(),firstCamp});
 }
}
assert(fixtures.length>=2);fs.writeFileSync('app/tests/fixtures/v2-objectives-journeys.json',JSON.stringify(fixtures,null,2));
const old=JSON.parse(fs.readFileSync('app/tests/fixtures/v2-objectives-investment-journey9.json'));
const session=new JourneySession(old.options);let found=false;
for(const c of old.commands){assert.equal(session.send(c).error,null);const s=session.getState();if(s.region.id==='pass'&&s.decision?.options.some(o=>o.equipment?.amount===2)){found=true;break;}}
assert(found);fs.writeFileSync('app/tests/fixtures/v2-objectives-investment.json',JSON.stringify(session.exportSave(),null,2));
save('production-journey10-replay',{ruleset:'canaan.v2.journey.10',checked:proof.length,proof});console.log(proof.length+' production replays and '+fixtures.length+' current fixtures verified');
