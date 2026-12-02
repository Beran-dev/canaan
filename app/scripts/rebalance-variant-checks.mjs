import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';import path from 'node:path';
import {variantEngine,ROOT} from './lib/rebalance-experiments.mjs';
await variantEngine();const {JOURNEY_REGIONS:baseline}=await import(pathToFileURL(path.join(ROOT,'engines/baseline/src/content/v2/journey.js')));
for(const name of ['protection-namar','protection-sarel','convoi','audience','gel']){
 await variantEngine(name);const {JOURNEY_REGIONS:actual}=await import(pathToFileURL(path.join(ROOT,'engines',name,'src/content/v2/journey.js')));
 const expected=structuredClone(baseline),get=(region,id)=>expected[region].encounters.find(o=>o.id===id);
 if(name==='protection-namar'){const c=get('salt-region','stelae').condition;c.rules[0].amount=3;c.rules[1].amount=2;}
 if(name==='protection-sarel')get('marsh','stelae').condition.amount=4;
 if(name==='convoi'){const c=get('salt-region','exceptional').condition;c.rules[0].amount=6;c.rules[1].amount=4;}
 if(name==='audience'){const c=get('canaan','exceptional').condition;c.rules[0].amount=7;c.rules[1].amount=6;}
 if(name==='gel')expected.highlands.main.dangers.wave.target='robust';
 assert.deepEqual(actual,expected,'Only declared family changes: '+name);
 for(const id of Object.keys(expected))assert.equal(actual[id].main.condition.amount,baseline[id].main.condition.amount);
 console.log(name+': isolated content delta OK');
}
