import test from 'node:test';import assert from 'node:assert/strict';
import {createRegionEngine} from '../../src/application/v2/createRegionEngine.js';
import {investmentForecast,rebalancePlan} from '../../scripts/lib/rebalance-profiles.mjs';
import {moveCard} from '../../src/domain/v2/zones.js';
test('food forecast ignores hidden draw order and never mutates the state',()=>{
 const e=createRegionEngine({journey:true,captureSnapshots:false,protectEvaluationInputs:false}),s=e.createRun({seed:42});
 const before=structuredClone(s),other=structuredClone(s);other.zones.deck.reverse();
 assert.deepEqual(investmentForecast(s),investmentForecast(other));
 assert.deepEqual(rebalancePlan(e,s,'opportuniste'),rebalancePlan(e,other,'opportuniste'));assert.deepEqual(s,before);
});
test('an empty exceptional is declined with no food, but an irreversible group is never withdrawn',()=>{
 const e=createRegionEngine({journey:true,captureSnapshots:false}),s=e.createRun({seed:42});s.resources.supplies=0;
 assert.equal(investmentForecast(s).allow,false);assert.equal(investmentForecast(s).reason,'réserve-insuffisante');
 const c=s.zones.hand.find(c=>c.type==='minion');moveCard(s,c.id,{objectiveId:'exceptional'});
 assert.equal(investmentForecast(s).allow,true);assert.equal(investmentForecast(s).reason,'engagement-irréversible');
});
test('food forecast accounts for the future growth of the final threshold',()=>{
 const e=createRegionEngine({journey:true,captureSnapshots:false}),s=e.createRun({seed:42});
 const before=investmentForecast(s);s.objectives[0].dangers.growth={amount:2,protection:'itineraire',protectedAmount:1};
 const after=investmentForecast(s);assert(after.futureGrowth>0);assert(after.requiredFood>=before.requiredFood);s.region.preparations.push('itineraire');assert(investmentForecast(s).futureGrowth<after.futureGrowth);
});
