import fs from 'node:fs';
import assert from 'node:assert/strict';
import { CampaignSession } from '../src/application/v2/CampaignSession.js';
import { createCampaignEngine } from '../src/application/v2/createCampaignEngine.js';
import { CAMPAIGN_RULESET, CAMPAIGN_CONFRONTATIONS } from '../src/content/v2/campaign.js';
import { heroCard, heroGroup } from '../src/domain/v2/heroes.js';
import { allMembers, findCard, assertUniqueCards } from '../src/domain/v2/zones.js';
import { campaignPlan } from './lib/campaign-profiles.mjs';
assert.equal(CAMPAIGN_RULESET,'campaign.7-escalation-dev');
const difficulty=process.argv[2]??'normal';
assert(['normal','hard','extreme'].includes(difficulty),'Difficulté inconnue');
const out='work/campaign-escalation-2026-10-31'+(difficulty==='normal'?'':'-'+difficulty);fs.mkdirSync(out,{recursive:true});
const profiles=['presse','prudent','opportuniste'], heroes=['maira','elem','eshara','hador','tirsa'];
const ids=CAMPAIGN_CONFRONTATIONS.map(c=>c.id), banners=['builders','watchers','conquerors'];
const engine=createCampaignEngine({captureSnapshots:false}),results=[];
const card=(s,o)=>findCard(s,o.cardId??o.id)?.card;
function plan(s,profile,order){
 if(s.phase==='confrontation-choice')return {type:'CHOOSE_CONFRONTATION',chapterId:order.find(id=>!s.campaign.confrontations.includes(id))};
 if(s.decision){
  const d=s.decision;let option;
  const ranked=score=>[...d.options].sort((a,b)=>score(b)-score(a))[0];
  if(d.title.startsWith('Partager le fardeau'))option=ranked(o=>{const c=card(s,o);return c?(c.shield?10:0)+c.hp-(c.heroId?2:0):0;});
  if(d.title.startsWith('Prévoir la route'))option=ranked(o=>{const c=card(s,o);return c?.type==='minion'?c.hp+Object.values(c.domains).reduce((a,b)=>a+b,0):0;});
  if(d.options.some(o=>o.actionLabel==='Soigner +1 PV'))option=ranked(o=>{const c=card(s,o);return o.actionLabel==='Soigner +1 PV'&&c?(c.heroId?10:0)+c.maxHp-c.hp:-100;});
  if(d.title==='Les familles de la ferme fortifiée')option=d.options.find(o=>o.id===(profile==='prudent'?'shelter':'discreet'));
  if(d.title==='Après la traversée de Rémat')option=d.options.find(o=>o.id===(profile==='prudent'?'together':'separate'));
  if(d.title==='Les témoins et les tablettes sont à l’abri')option=d.options.find(o=>o.id===(profile==='opportuniste'&&s.resources.supplies>=5?'artisans':profile==='prudent'?'witnesses':'copies'));
  if(option)return {type:'CHOOSE_DECISION',decisionId:d.id,optionId:option.id};
 }
 if(s.phase==='playing'){
  const hero=heroCard(s),group=heroGroup(s),main=s.objectives[0];
  if(!s.campaign.heroes.activeUsed&&!engine.evaluate(s,main)&&!engine.getReadyObjectives(s).length){
   const base={type:'HERO_ACTIVE'};
   if(hero.heroId==='hador'&&group&&hero.hp>=3)return base;
   if(hero.heroId==='maira'&&group?.attached.length>=2&&group.attached.some(c=>c.hp>=2))return base;
   if(hero.heroId==='elem'){const o=s.objectives.find(o=>o.kind==='secondary'&&o.status==='active'&&o.attached.length&&o.threat&&!o.heroWard);if(o)return {...base,objectiveId:o.id};}
   if(hero.heroId==='eshara'&&s.zones.deck.length>=2&&s.zones.hand.filter(c=>c.type==='minion').length<3)return base;
   if(hero.heroId==='tirsa'){const c=[...s.zones.discard].filter(c=>c.type==='minion'&&c.hp>0&&!s.pendingRecoveries.includes(c.id)).sort((a,b)=>b.hp-a.hp)[0];if(c)return {...base,cardId:c.id};}
  }
  let view=s;
  // A cautious player keeps a wounded hero available, without changing engine state.
  if(profile==='prudent'&&hero.hp<=2){view=structuredClone(s);view.zones.hand=view.zones.hand.filter(c=>c.id!==hero.id);}
  const c=campaignPlan(engine,view,profile);
  if(c?.type==='ASSIGN'&&c.cardId===hero.id){
   const o=s.objectives.find(o=>o.id===c.objectiveId);
   if(o.dangers?.entry&&!s.region.preparations.includes(o.dangers.entry)&&hero.hp===1&&!hero.shield){view=structuredClone(s);view.zones.hand=view.zones.hand.filter(c=>c.id!==hero.id);return campaignPlan(engine,view,profile);}
  }
  return c;
 }
 return campaignPlan(engine,s,profile);
}
for(let scenario=0;scenario<10;scenario++)for(const profile of profiles){
 const heroId=heroes[scenario%5],seed=scenario<5?42:137,banner=banners[(scenario%5+Math.floor(scenario/5))%3],order=scenario<5?ids:ids.toReversed();
 const key=`${profile}-${heroId}-${seed}-${banner}`,session=new CampaignSession({seed,difficulty,banner,heroId},engine);
 const row={key,difficulty,profile,heroId,seed,banner,order,actions:0,famine:0,famineHits:0,exhaustedCards:0,promotions:0,actives:0,heroAssignments:0,secondaries:0,exceptionals:0,antagonists:0,chapters:[],damageSources:{},heroDamageSources:{},decisions:{}};
 let tail=[];
 try{
  for(;row.actions<1600;row.actions++){
   const s=session.getState();if(['lost','campaign-complete'].includes(s.phase))break;
   const command=plan(s,profile,order);assert(command,'Politique sans commande');
   const r=session.send(command);assert.equal(r.error,null,JSON.stringify({key,command,phase:s.phase}));assertUniqueCards(r.state);
   if(command.type==='ASSIGN'&&command.cardId===heroCard(s).id)row.heroAssignments++;
   if(command.type==='CHOOSE_DECISION')row.decisions[s.decision.title]=command.optionId;
   for(const e of r.events){
    if(e.type==='famine'){row.famine++;row.famineHits+=e.count;}
    if(e.type==='exhausted')row.exhaustedCards++;
    if(e.type==='campaign-promoted')row.promotions++;
    if(e.type==='hero-active')row.actives++;
    if(e.type==='damage'){const source=e.source??'non précisée';row.damageSources[source]=(row.damageSources[source]??0)+e.before-e.after;if(e.cardId===heroCard(s).id)row.heroDamageSources[source]=(row.heroDamageSources[source]??0)+e.before-e.after;}
    if(e.type==='objective-completed'){const o=s.objectives.find(o=>o.id===e.objectiveId);if(o?.kind==='secondary'){row.secondaries++;if(o.exceptional)row.exceptionals++;}if(o?.kind==='antagonist')row.antagonists++;}
    if(e.type==='region-completed')row.chapters.push({id:s.region.id,turns:s.turn,supplies:r.state.resources.supplies,heroHp:heroCard(r.state).hp,promoted:allMembers(r.state).filter(c=>c.rarity!=='bronze').length});
   }
   tail.push({region:s.region.id,turn:s.turn,command,events:r.events.filter(e=>['damage','exhausted','defeat','famine'].includes(e.type))});if(tail.length>12)tail.shift();
  }
  const end=session.getState();Object.assign(row,{phase:end.phase,reason:end.defeatReason??null,region:end.region.id,turn:end.turn,completed:end.campaign.completed.length,turns:end.campaign.totalTurns+(end.phase==='lost'?end.turn:0),supplies:end.resources.supplies,heroHp:heroCard(end).hp,cardCount:end.cardCount,facts:end.campaign.facts});
  assert(['lost','campaign-complete'].includes(end.phase),'Limite de 1600 commandes atteinte');
  const save=session.exportSave(),replay=new CampaignSession(save.options,engine);replay.restore(save);assert.deepEqual(replay.getState(),end);row.replayIdentical=true;
  if(end.phase==='lost'){const checkpoint=end.campaign.checkpoint;const retry=session.send({type:'RETRY_CHAPTER'});assert.equal(retry.error,null);assert.deepEqual(retry.state.zones,checkpoint.zones);assert.equal(retry.state.rng,checkpoint.rng);assert.equal(retry.state.campaign.heroes.id,heroId);row.retryRestored=true;}
  fs.writeFileSync(`${out}/${key}.json`,JSON.stringify({row,save,tail},null,2));
 }catch(e){row.error=e.message;row.phase=session.getState().phase;fs.writeFileSync(`${out}/${key}-error.json`,JSON.stringify({row,save:session.exportSave(),tail},null,2));}
 results.push(row);fs.writeFileSync(out+'/results.json',JSON.stringify({ruleset:CAMPAIGN_RULESET,policy:'campaign-playtest.1',difficulty,results},null,2));console.log(JSON.stringify({key,phase:row.phase,completed:row.completed,turns:row.turns,reason:row.reason,error:row.error}));
}
console.log('DONE '+results.length);
