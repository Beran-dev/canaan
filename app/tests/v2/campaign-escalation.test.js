import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN_REGIONS } from '../../src/content/v2/campaign.js';
import { influenceRule, adjustInfluence } from '../../src/content/v2/main-condition.js';
import { applyFinaleAids } from '../../src/content/v2/finale.js';
import { objectiveDangerEffects, mainGrowthStep, mainDangerLines } from '../../src/domain/v2/region/objective-dangers.js';
import { createCampaignEngine } from '../../src/application/v2/createCampaignEngine.js';

function fixture(id) {
 const s=createCampaignEngine().createRun({seed:42});
 s.region.preparations=[];s.objectives=[{...structuredClone(CAMPAIGN_REGIONS[id].main),attached:[],status:'active'}];
 return s;
}
test('late principals require complementary domains; influence aids never remove these requirements',()=>{
 const engine=createCampaignEngine();
 for(const id of ['meren-archives','remat-crossing','canaan-lands','canaan-liberation']){
  const s=fixture(id),m=s.objectives[0];
  m.attached=[{id:'probe',type:'minion',hp:3,domains:{guerre:0,science:0,travail:0}}];
  // Influence alone is insufficient, even after every reduction.
  adjustInfluence(m.condition,-999);assert.equal(engine.evaluate(s,m),false);
  for(const c of m.condition.rules.filter(r=>r.type==='domain'))m.attached[0].domains[c.domain]=c.amount;
  assert.equal(engine.evaluate(s,m),true);
 }
 const destination=structuredClone(CAMPAIGN_REGIONS['canaan-liberation']);
 const domains=structuredClone(destination.main.condition.rules.slice(1));
 applyFinaleAids(destination,{'appel-au-serment':true,'approche-discrete':true,'relais-habitants':true,'pompes-reparees':true});
 assert.equal(influenceRule(destination.main.condition).amount,28);
 assert.deepEqual(destination.main.condition.rules.slice(1),domains);
});
test('lands escalation starts at end of turn four, caps at six, and changes influence only',()=>{
 const state=fixture('canaan-lands'),main=state.objectives[0],events=[];
 const ctx={state,emit:(type,e)=>events.push({type,...e})};
 for(let turn=1;turn<=12;turn++){state.turn=turn;const before=influenceRule(main.condition).amount;objectiveDangerEffects['grow-main'](ctx);assert.equal(influenceRule(main.condition).amount-before,turn>=4&&turn<=9?1:0);}
 assert.equal(main.growth,6);assert.equal(main.condition.rules[1].amount,10);
 assert.equal(events.length,6);
});
test('final escalation accelerates at turn six and reductions retain the acquired growth budget',()=>{
 const state=fixture('canaan-liberation'),main=state.objectives[0],ctx={state,emit:()=>{}};
 for(let turn=1;turn<=5;turn++){state.turn=turn;objectiveDangerEffects['grow-main'](ctx);}
 assert.equal(main.growth,5);state.turn=6;assert.equal(mainGrowthStep(state,main),2);
 assert.match(mainDangerLines(state,main).join(' '),/tour 6/);
 objectiveDangerEffects['grow-main'](ctx);
 const before=influenceRule(main.condition).amount;
 objectiveDangerEffects['reduce-main'](ctx,{amount:6});
 assert.equal(influenceRule(main.condition).amount,before-6);assert.equal(main.growth,7);
 for(let turn=7;turn<=10;turn++){state.turn=turn;objectiveDangerEffects['grow-main'](ctx);}
 assert.equal(main.growth,10);assert.equal(mainGrowthStep(state,main),0);
 assert.equal(main.condition.rules[1].amount,10);
});
