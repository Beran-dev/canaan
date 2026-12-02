import {excellentPlan} from './player-profiles.mjs';
import {domainValue,totalValue,objectiveDomainValue,powerCost} from '../../src/domain/v2/modifiers.js';
export const OBJECTIVE_PROFILE_VERSION='objectives.2';
const subsets=items=>items.reduce((out,c)=>[...out,...out.map(a=>[...a,c])],[[]]);
function progress(s,o,c=o.condition){
 if(c.type==='all')return c.rules.reduce((n,r)=>n+progress(s,o,r),0)/c.rules.length;
 if(c.type==='any')return Math.max(...c.rules.map(r=>progress(s,o,r)));
 if(c.type==='hold')return progress(s,o,c.rule)*.9;
 if(c.type==='domain')return Math.min(1,objectiveDomainValue(s,o,c.domain)/c.amount);
 if(c.type==='total')return Math.min(1,o.attached.reduce((n,m)=>n+totalValue(s,m),0)/c.amount);
 if(c.type==='members')return Math.min(1,o.attached.length/c.min);
 if(c.type==='hp')return Math.min(1,o.attached.reduce((n,m)=>n+m.hp,0)/c.amount);
 return 0;
}
export function objectivePlan(engine,s,profile){
 if(s.decision||s.phase==='camp')return excellentPlan(engine,s)[0];
 const ready=new Set(engine.getReadyObjectives(s).map(o=>o.id));
 const main=s.objectives.find(o=>o.kind==='main');
 if(engine.evaluate(s,main)||ready.size)return {type:'END_TURN'};
 const hand=s.zones.hand.filter(c=>c.type==='minion'&&c.hp>0);
 const active=s.objectives.filter(o=>o.status==='active'&&!ready.has(o.id));
 const relevant=[main.dangers?.entry,main.dangers?.wave?.mainProtection,main.dangers?.wave?.secondaryProtection,main.dangers?.wave?.periodProtection,main.dangers?.growth?.protection].filter(Boolean);
 const missing=o=>o.rewards.some(r=>r.type==='preparation'&&relevant.includes(r.tag)&&!s.region.preparations.includes(r.tag));
 const benefit=o=>o.kind==='main'?100:o.exceptional?profile==='opportuniste'&&s.resources.supplies>=5?125:0:missing(o)?profile==='prudent'&&s.turn<=5?150:profile==='opportuniste'&&s.turn<=3?90:15:o.rewards.some(r=>r.type==='gain-supplies')?s.resources.supplies<4?130:10:5;
 const prediction=(o,cards)=>({...o,attached:[...o.attached,...cards.map(c=>({...c,hp:c.hp-(o.dangers?.entry&&!s.region.preparations.includes(o.dangers.entry)&&!c.shield?1:0)}))].filter(c=>c.hp>0)});
 // Investment may span draws; only visible hand and current group inform the choice.
 const exceptional=active.find(o=>o.exceptional);
 if(profile==='opportuniste' && exceptional && !main.attached.length && hand.length &&
   (exceptional.attached.length || s.resources.supplies>=7 && s.turn<=3 && progress(s,prediction(exceptional,hand))>=.72)){
   const before=progress(s,exceptional);
   const c=[...hand].sort((a,b)=>progress(s,prediction(exceptional,[b]))-progress(s,prediction(exceptional,[a])))[0];
   if(progress(s,prediction(exceptional,[c]))>before)return {type:'ASSIGN',cardId:c.id,objectiveId:exceptional.id};
 }
 let best;
 for(const o of active){if(!benefit(o))continue;for(const cards of subsets(hand)){
  if(!cards.length)continue;
  let target=prediction(o,cards);if(o.approaches&&!o.approachId)target={...target,condition:{type:'any',rules:o.approaches.filter(a=>s.resources.supplies>=(a.suppliesCost??0)).map(a=>a.condition)}};
  if(!target.condition.rules?.length&&target.condition.type==='any')continue;
  const test=target.condition.type==='hold'?{...target,condition:target.condition.rule}:target;
  if(!engine.evaluate(s,test))continue;
  const score=benefit(o)/(cards.length+1);
  if(!best||score>best.score)best={score,c:cards[0],o};
 }}
 if(best)return {type:'ASSIGN',cardId:best.c.id,objectiveId:best.o.id};
 // Powers use only visible groups; never inspect future draws.
 for(const c of s.zones.hand.filter(c=>c.type==='power')){
  const t=c.effects[0].type;
  if(t==='draw'&&c.commandCost<=s.resources.command&&s.zones.deck.length+s.zones.discard.length&&hand.length<6)return {type:'PLAY_POWER',cardId:c.id};
  if(t==='recall'&&c.commandCost<=s.resources.command&&s.zones.discard.some(c=>c.type==='minion'&&c.hp>0))return {type:'PLAY_POWER',cardId:c.id};
  if(t==='boost'){
   for(const o of active.filter(o=>o.attached.length&&benefit(o)&&powerCost(s,c,o.id)<=s.resources.command)){
    const copy={...s,modifiers:[...s.modifiers,...o.attached.map(m=>({cardId:m.id,domain:c.effects[0].domain,amount:c.effects[0].amount}))]};
    if(progress(copy,o)>progress(s,o))return {type:'PLAY_POWER',cardId:c.id,objectiveId:o.id};
   }
  }
  if(['heal-objective','shield-objective'].includes(t)){
   const o=active.find(o=>o.attached.some(m=>t==='heal-objective'?m.hp<m.maxHp:!m.shield)&&powerCost(s,c,o.id)<=s.resources.command);
   if(o)return {type:'PLAY_POWER',cardId:c.id,objectiveId:o.id};
  }
 }
 // Persistent commitment: choose one useful group, including an incomplete main.
 let partial;
 for(const o of active.filter(o=>!o.exceptional))for(const c of hand){
  if(o.kind!=='main'&&!missing(o)&&!(s.resources.supplies<4&&o.rewards.some(r=>r.type==='gain-supplies')))continue;
  const before=progress(s,o),after=progress(s,prediction(o,[c]));
  if(after<=before)continue;
  const score=(after-before)*benefit(o)*(o.attached.length?1.5:1);
  if(!partial||score>partial.score)partial={score,o,c};
 }
 if(partial)return {type:'ASSIGN',cardId:partial.c.id,objectiveId:partial.o.id};
 return {type:'END_TURN'};
}
