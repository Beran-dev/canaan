import { influenceRule, adjustInfluence } from "../../../content/v2/main-condition.js";
const has=(s,tag)=>s.region.preparations.includes(tag);
export function mainGrowthStep(s,m){
 const g=m.dangers.growth;if(s.turn<(g.from??1))return 0;
 const base=s.turn>=(g.accelerateFrom??Infinity)?g.acceleratedAmount:g.amount;
 const protectedGrowth=has(s,g.protection),cap=protectedGrowth?g.protectedCap:g.cap;
 return cap!=null?Math.max(0,Math.min(base,cap-(m.growth??0))):protectedGrowth?g.protectedAmount:base;
}
export function mainDangerLines(state, main){
 const d=main.dangers;if(!d)return [];
 const lines=[];
 if(d.entry)lines.push(`À l’affectation sur le principal : ${has(state,d.entry)?'entrée libre, aucune blessure':'1 blessure par entrant'} · ${d.entry} libère l’entrée.`);
 if(d.wave){const w=d.wave;lines.push(`Sur ${w.mainOnly?'le principal':'le plateau'} : 1 blessure au plus ${w.target==='fragile'?'fragile':'robuste'} de chaque groupe admissible. Prochaine vague : fin du tour ${main.nextWave??w.period}. ${w.mainProtection?`${w.mainProtection} met le principal à l’abri des vagues. `:''}${w.secondaryProtection?`${w.secondaryProtection} met les secondaires à l’abri des vagues. `:''}${w.periodProtection?`${w.periodProtection} espace les vagues à ${w.protectedPeriod} tours, sans avancer la prochaine.`:''}`);}
 if(d.growth){const g=d.growth;lines.push(`Prochaine aggravation : influence +${mainGrowthStep(state,main)} après échec.${g.from?` Début : fin du tour ${g.from}.`:''}${g.accelerateFrom?` Dès la fin du tour ${g.accelerateFrom} : +${g.acceleratedAmount} par tour.`:''}${g.cap!=null?` Plafond des hausses : +${g.cap}.`:''}${g.protection?` ${g.protection} ${g.protectedCap!=null?`plafonne les hausses acquises à +${g.protectedCap}, sans les retirer`:`réduit les prochaines hausses à +${g.protectedAmount}`}.`:''} Hausses acquises : +${main.growth??0}.`);}
 lines.push(`Préparatifs obtenus : ${state.region.preparations.join(', ')||'aucune'}.`);return lines;
}
export const objectiveDangerEffects={
 'entry-danger'(ctx,e){const {cardId,objectiveId}=e.sourceEvent,o=ctx.state.objectives.find(o=>o.id===objectiveId);if(o?.dangers?.entry&&!has(ctx.state,o.dangers.entry))ctx.prepend([{type:'damage',cardId,objectiveId,amount:1,boardOnly:true,source:'entry'}]);},
 'main-danger'(ctx){const s=ctx.state,m=s.objectives.find(o=>o.kind==='main'),d=m?.dangers;if(!d)return;
 const effects=[];
 if(d.wave){const w=d.wave;m.nextWave??=w.period;if(s.turn>=m.nextWave){m.nextWave=s.turn+(has(s,w.periodProtection)?w.protectedPeriod:w.period);effects.push(...s.objectives.filter(o=>o.status==='active'&&(!w.mainOnly||o.kind==='main')&&!has(s,o.kind==='main'?w.mainProtection:w.secondaryProtection)).map(o=>({type:'board-hit',objectiveId:o.id,target:w.target,source:'main-wave'})));}}
 if(d.growth)effects.push({type:'grow-main'});ctx.prepend(effects);
 },
 'board-hit'(ctx,e){const o=ctx.state.objectives.find(o=>o.id===e.objectiveId&&o.status==='active');const cards=[...(o?.attached??[])].filter(c=>c.hp>0).sort((a,b)=>(e.target==='fragile'?a.hp-b.hp:b.hp-a.hp)||(a.id<b.id?-1:a.id>b.id?1:0));if(cards.length)ctx.prepend([{type:'damage',cardId:cards[0].id,objectiveId:o.id,amount:1,boardOnly:true,source:e.source??'local'}]);},
 'site-danger'(ctx,e){const o=ctx.state.objectives.find(o=>o.id===e.objectiveId&&o.status==='active');if(o&&(o.occupiedTurns??0)>=e.from)ctx.prepend([{type:'board-hit',objectiveId:o.id,target:e.target,source:'local'}]);},
 'grow-main'(ctx){const s=ctx.state,m=s.objectives.find(o=>o.kind==='main'),amount=mainGrowthStep(s,m);if(!amount)return;m.growth=(m.growth??0)+amount;const total=adjustInfluence(m.condition,amount);ctx.emit('threshold-increased',{objectiveId:m.id,amount:total,increase:amount,source:'main-growth'});},
 'reduce-main'(ctx,e){const m=ctx.state.objectives.find(o=>o.kind==='main');const before=influenceRule(m.condition).amount;const after=adjustInfluence(m.condition,-e.amount);ctx.emit('threshold-reduced',{objectiveId:m.id,sourceObjectiveId:e.objectiveId,sourceTitle:ctx.state.objectives.find(o=>o.id===e.objectiveId)?.title,before,after});},
};
export const objectiveDangerRules=[{id:'entry-danger',on:'assigned',effects:[{type:'entry-danger'}]}];

/** The principal's dangers, one part each, with whom they strike (entry: the member placed; wave: robust or fragile). */
export function mainDangerParts(s,m){
 const d=m.dangers;if(!d)return [];
 const parts=[];
 if(d.entry)parts.push({kind:'entry',target:'entry',text:'Entrée : '+(s.region.preparations.includes(d.entry)?'libre':'−1 PV')});
 if(d.wave)parts.push({kind:'wave',target:d.wave.target==='fragile'?'fragile':'robust',text:'Vague T'+(m.nextWave??d.wave.period)+' : −1 PV/'+(d.wave.mainOnly?'principal':'groupe')});
 if(d.growth){const g=d.growth;parts.push({kind:'growth',text:'Prochaine hausse : +'+mainGrowthStep(s,m)+(g.from&&s.turn<g.from?' · dès T'+g.from:'')+(g.accelerateFrom?' · T'+g.accelerateFrom+' : +'+g.acceleratedAmount:'')});}
 return parts;
}
export function mainDangerSummary(s,m){
 if(!m.dangers)return m.threatLabel;
 return mainDangerParts(s,m).map(p=>p.text).join(' · ');
}
