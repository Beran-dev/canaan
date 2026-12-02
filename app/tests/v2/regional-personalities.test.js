import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JOURNEY_REGIONS,ROUTE_NODES,JOURNEY_RULESET} from '../../src/content/v2/journey.js';
import {createRegionEngine} from '../../src/application/v2/createRegionEngine.js';
import {JourneySession} from '../../src/application/v2/JourneySession.js';
import {findCard,moveCard,assertUniqueCards} from '../../src/domain/v2/zones.js';
import {domainValue,totalValue} from '../../src/domain/v2/modifiers.js';

function fixture(id,site){
 const e=createRegionEngine({journey:true,captureSnapshots:false});
 const s=e.createRun({seed:42,config:{handSize:17}}),r=structuredClone(JOURNEY_REGIONS[id]);
 Object.assign(s.region,{id,name:r.name,remaining:r.encounters.filter(o=>o.id!==site).slice(3),preparations:[],pressure:[]});
 s.objectives=[r.main,r.encounters.find(o=>o.id===site),...r.encounters.filter(o=>o.id!==site).slice(0,3)].map(o=>({...o,status:'active',attached:[],bornTurn:0}));
 s.objectives[0].condition.amount=999;
 return {e,s};
}
function act(e,s,c){const r=e.dispatch(s,c);assert.equal(r.error,null);assertUniqueCards(r.state);return r.state;}

test('regional offers keep finite catalogues and their route announcements match actual rules',()=>{
 for(const r of Object.values(JOURNEY_REGIONS)){
  assert.equal(new Set(r.encounters.map(o=>o.id)).size,r.encounters.length);
  assert.equal(r.encounters.filter(o=>o.exceptional).length,1);
  assert.equal(r.encounters.slice(0,4).filter(o=>o.exceptional).length,1);
  const route=ROUTE_NODES.find(n=>n.id===r.id);assert.equal(route.advantage,r.main.personality.benefit);assert.equal(route.risk,r.main.personality.risk);
 }
 assert.equal(JOURNEY_REGIONS.marsh.encounters[4].id,'spring');
 assert.equal(JOURNEY_REGIONS.oasis.encounters[2].id,'quarry');
 assert.equal(JOURNEY_REGIONS.ruins.encounters[4].id,'passage');
 assert.equal(JOURNEY_REGIONS.highlands.main.dangers.wave.target,'robust');
 assert(JOURNEY_REGIONS.canaan.encounters.slice(0,4).some(o=>o.id==='granary'));
});

test('Sarel heals outside its participants, at most two HP each, and never revives exhausted members',()=>{
 let {e,s}=fixture('marsh','spring');
 for(const id of ['m3','m10'])moveCard(s,id,{objectiveId:'spring'});
 findCard(s,'m6').card.hp=1;findCard(s,'m9').card.hp=1;
 findCard(s,'m1').card.hp=0;moveCard(s,'m1',{zone:'exhausted'});
 s=act(e,s,{type:'END_TURN'});assert.match(s.decision.title,/4 restant/);
 assert(!s.decision.options.some(o=>o.cardId==='m1'));
 for(let i=0;i<2;i++)s=act(e,s,{type:'CHOOSE_DECISION',decisionId:s.decision.id,optionId:'m9'});
 assert(!s.decision.options.some(o=>o.cardId==='m9'));
 s=act(e,s,{type:'CHOOSE_DECISION',decisionId:s.decision.id,optionId:'m6'});
 assert.equal(s.decision,null);assert.equal(findCard(s,'m9').card.hp,3);assert.equal(findCard(s,'m6').card.hp,2);assert.equal(findCard(s,'m1').zone,'exhausted');
});

test('Tazir care is an exclusive approach and can be declined before committing a member',()=>{
 let {e,s}=fixture('oasis','quarry');
 s=act(e,s,{type:'ASSIGN',cardId:'m6',objectiveId:'quarry'});
 assert(s.decision.options.some(o=>o.id==='care'));
 s=act(e,s,{type:'SKIP_REWARD',decisionId:s.decision.id});assert.equal(findCard(s,'m6').zone,'hand');
 s=act(e,s,{type:'ASSIGN',cardId:'m6',objectiveId:'quarry'});
 s=act(e,s,{type:'CHOOSE_DECISION',decisionId:s.decision.id,optionId:'care'});
 const o=s.objectives.find(o=>o.id==='quarry');assert.equal(o.approachId,'care');assert.deepEqual(o.rewards.map(r=>r.type),['heal-offer']);
 assert(!o.rewards.some(r=>r.type==='gain-supplies'));
});

test('Meren equipment adds two Science and two general influence without supplying Guerre or Travail',()=>{
 let {e,s}=fixture('ruins','passage');
 for(const id of ['m6','m5','m9'])moveCard(s,id,{objectiveId:'passage'});
 const before=structuredClone(s),card=findCard(s,'m6').card;
 s=act(e,s,{type:'END_TURN'});assert(s.decision.options.some(o=>o.cardId===card.id));
 assert(!s.decision.options.some(o=>o.cardId==='m10'));
 s=act(e,s,{type:'CHOOSE_DECISION',decisionId:s.decision.id,optionId:card.id});
 const equipped=findCard(s,card.id).card;
 assert.equal(domainValue(s,equipped,'science')-domainValue(before,card,'science'),2);
 assert.equal(totalValue(s,equipped)-totalValue(before,card),2);
 for(const domain of ['guerre','travail'])assert.equal(domainValue(s,equipped,domain),domainValue(before,card,domain));
 assert.equal(s.modifiers.find(m=>m.source==='equipment').duration,'run');
});

test('journey.11 refuses journey.10 saves atomically and preserves them',()=>{
 const old=JSON.parse(fs.readFileSync(new URL('../fixtures/v2-objectives-journeys-journey10.json',import.meta.url)));
 const session=new JourneySession(),before=session.getState();assert.equal(JOURNEY_RULESET,'canaan.v2.journey.11');
 for(const f of old){const text=JSON.stringify(f.save);assert.throws(()=>session.restore(f.save),/incompatible/);assert.equal(JSON.stringify(f.save),text);assert.deepEqual(session.getState(),before);}
});
