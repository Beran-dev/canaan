import assert from 'node:assert/strict';import {factory,ROOT} from './lib/personality-experiments.mjs';import path from 'node:path';import {pathToFileURL} from 'node:url';
import {JOURNEY_REGIONS} from '../src/content/v2/journey.js';
const catalogue=async name=>{await factory(name);return (await import(pathToFileURL(path.join(ROOT,'engines',name,'src/content/v2/journey.js')))).JOURNEY_REGIONS;};
const base=await catalogue('baseline'),selected=await catalogue('selected');
assert.deepEqual(JOURNEY_REGIONS,selected,'Production must match the final tested candidate, not an exploratory variant');
for(const id of Object.keys(base)){
 assert.equal(selected[id].main.condition.amount,base[id].main.condition.amount);
 assert.deepEqual(selected[id].main.dangers,base[id].main.dangers);
 assert.equal(selected[id].encounters.length,base[id].encounters.length);
 assert.equal(selected[id].encounters.filter(o=>o.exceptional).length,1);
 assert.equal(new Set(selected[id].encounters.map(o=>o.id)).size,selected[id].encounters.length);
 if(['salt-region','pass','highlands','canaan'].includes(id)){const copy=structuredClone(selected[id]);delete copy.main.personality;assert.deepEqual(copy,base[id]);}
}
assert.equal(selected.marsh.encounters[4].id,'spring');assert.equal(selected.oasis.encounters[2].id,'quarry');assert.equal(selected.ruins.encounters[4].id,'passage');
assert.deepEqual(base.highlands.main.dangers.wave,selected.highlands.main.dangers.wave);
console.log('Seven regions: main thresholds/dangers unchanged, finite catalogues preserved, three family deltas isolated');
