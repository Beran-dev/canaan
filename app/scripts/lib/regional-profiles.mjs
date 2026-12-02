import {rebalancePlan} from './rebalance-profiles.mjs';
import {excellentPlan} from './player-profiles.mjs';
import {goalCommand} from './rebalance-experiments.mjs';
export const PERSONALITY_PROFILE_VERSION='regional.1';
export const visibleMembers=s=>[...s.zones.hand,...s.zones.discard,...s.objectives.flatMap(o=>o.attached)].filter(c=>c.type==='minion'&&c.hp>0);
export const visibleWounds=s=>visibleMembers(s).reduce((n,c)=>n+c.maxHp-c.hp,0);
export function regionalPlan(engine,s,profile){
 if(s.decision){
  const care=s.decision.options.find(o=>o.approach?.id==='care');
  if(care&&profile!=='rapide'&&visibleWounds(s)>=2&&s.resources.supplies>=3)return {type:'CHOOSE_DECISION',decisionId:s.decision.id,optionId:care.id};
  return excellentPlan(engine,s)[0];
 }
 if(s.phase!=='playing')return rebalancePlan(engine,s,profile);
 if(engine.getReadyObjectives(s).length||engine.evaluate(s,s.objectives[0]))return {type:'END_TURN'};
 if(profile!=='rapide'&&!s.objectives[0].attached.length){
  const wounded=visibleWounds(s);
  if(s.region.id==='marsh'&&wounded>=3&&s.resources.supplies>=3){
   const spring=s.objectives.find(o=>o.id==='spring'&&o.status==='active'&&o.rewards.some(r=>r.type==='heal-offer'&&!r.participantsOnly));
   if(spring)return goalCommand(engine,s,'spring');
  }
  if(s.region.id==='oasis'&&wounded>=3&&s.resources.supplies>=4){
   const well=s.objectives.find(o=>o.id==='quarry'&&o.status==='active'&&o.approaches?.some(a=>a.id==='care'));
   if(well&&(!well.approachId||well.approachId==='care'))return goalCommand(engine,s,'quarry');
  }
  if(profile==='opportuniste'&&s.region.id==='ruins'&&s.resources.supplies>=5&&s.turn<=4){
   const gear=s.objectives.find(o=>o.status==='active'&&o.rewards.some(r=>r.type==='equip-offer'&&r.domain==='science'));
   if(gear&&visibleMembers(s).some(c=>c.domains.science>=2&&c.equipment?.domain!=='science'))return goalCommand(engine,s,gear.id);
  }
 }
 return rebalancePlan(engine,s,profile);
}
