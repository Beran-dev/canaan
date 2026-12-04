const d=(domain,amount)=>({type:'domain',domain,amount});
const all=(...rules)=>({type:'all',rules});
const prep=tag=>({type:'preparation',tag});
const food=amount=>({type:'gain-supplies',amount});
const heal=remaining=>({type:'heal-offer',remaining,allocations:{},participantsOnly:true,perMemberCap:99});
const equip=domain=>({type:'equip-offer',domain,amount:2,distinct:true});
export const MAIN_DANGERS={
 'salt-region':{threshold:18,entry:'itineraire'},
 marsh:{threshold:16,wave:{period:1,target:'robust',mainProtection:'itineraire',secondaryProtection:'ouvrage'}},
 pass:{threshold:20,entry:'passage',wave:{period:1,target:'robust',mainOnly:true,mainProtection:'ouvrage'}},
 oasis:{threshold:19,wave:{period:2,protectedPeriod:3,periodProtection:'itineraire',target:'robust',mainProtection:'passage'}},
 ruins:{threshold:20,entry:'ouvrage',growth:{amount:1,cap:4,protection:'itineraire',protectedCap:2}},
 highlands:{threshold:21,entry:'passage',wave:{period:2,target:'robust',secondaryProtection:'ouvrage'}},
 canaan:{threshold:22,entry:'ouvrage',growth:{amount:2,protection:'itineraire',protectedAmount:1}},
};
const exceptional={
 'salt-region':['Grand convoi de Namar',all(d('travail',8),d('science',5),{type:'members',min:3}),2,'robust',[food(6),equip('travail')]],
 marsh:['Refuge des hautes digues',all(d('travail',7),d('science',5),{type:'members',min:3}),2,'fragile',[food(3),heal(6)]],
 pass:['Treuil du Grand Escarpement',all(d('guerre',8),d('travail',7)),1,'robust',[equip('guerre'),equip('travail')]],
 oasis:['Caravane des puits lointains',all(d('science',8),d('guerre',5),{type:'members',min:3}),2,'robust',[food(6),{type:'recruit-offer'}]],
 ruins:['Atelier des anciens bâtisseurs',all(d('science',8),d('travail',8)),1,'robust',[equip('science'),equip('travail')]],
 highlands:['Refuge au-dessus des nuages',all(d('travail',8),d('guerre',6),{type:'hp',amount:8}),1,'fragile',[food(4),heal(6)]],
 canaan:['Audience du seuil',all(d('science',9),d('travail',7),{type:'members',min:3}),1,'robust',[{type:'reduce-main',amount:6}]],
};
/** Complete replacement of journey.8 pressures; stable ordinary IDs and artwork. */
export function refactorObjectives(original){
 const r=structuredClone(original), danger=MAIN_DANGERS[r.id];
 r.pressure=[];
 r.main.condition={type:'total',amount:danger.threshold};
 r.main.dangers=structuredClone(danger);
 r.main.threat={type:'main-danger'};
 r.main.threatLabel='Dangers régionaux : consulter les coûts, les préparatifs qui les écartent et les prochaines aggravations.';
 const get=id=>r.encounters.find(o=>o.id===id);
 for(const o of r.encounters){
  for(const k of ['alarm','reinforcements','approaches','payment','successDamage','threat'])delete o[k];
  o.threatLabel='Aucune menace locale';
  switch(o.id){
   case 'granary':o.rewards=[food(3)];break;
   case 'passage':o.rewards=[prep('passage')];o.successDamage=1;break;
   case 'bridge':o.condition=all(d('travail',r.id==='canaan'?7:r.id==='marsh'?5:6),d('science',r.id==='marsh'?2:3));o.rewards=[prep('ouvrage')];o.threat={type:'site-danger',from:2,target:'robust',amount:1};break;
   case 'stelae':o.condition=d('science',r.id==='canaan'?7:r.id==='oasis'?7:6);o.rewards=[prep('itineraire')];o.threat={type:'increase-threshold',from:2,cap:2};break;
   case 'quarry':o.condition={type:'hold',rule:d('travail',4),turns:2};o.rewards=[equip('travail')];o.threat={type:'site-danger',from:1,target:'robust',amount:1};break;
   case 'escort':o.condition=all({type:'members',min:2},{type:'hp',amount:4});o.rewards=[heal(2)];break;
   case 'spring':o.condition={type:'total',amount:8};o.rewards=[heal(2)];break;
   case 'altar':o.condition={type:'any',rules:[d('science',5),{type:'paid'}]};o.payment=2;o.rewards=[{type:'support-offer'}];break;
   case 'market':o.rewards=[{type:'exchange-power-offer'}];break;
  }
 }
 if(r.id==='salt-region'){
  get('stelae').condition=all(d('guerre',4),d('science',3));delete get('stelae').threat;
  get('bridge').rewards.push({type:'equip-offer',domain:'travail',amount:1});
  get('passage').approaches=[{id:'fight',name:'Combattre',condition:d('guerre',7),rewards:[prep('passage')],successDamage:1,rewardLabel:'Passage · 1 blessure à la réussite'},{id:'negotiate',name:'Négocier',condition:d('science',6),rewards:[prep('passage')],suppliesCost:1,rewardLabel:'Passage'}];
 }
 if(['salt-region','pass','ruins','canaan'].includes(r.id))get('escort').rewards=[{type:'recruit-offer'}];
 if(r.id==='marsh'){get('passage').condition=all({type:'members',min:2},{type:'hp',amount:5});get('passage').rewards=[prep('itineraire')];delete get('passage').successDamage;}
 if(['pass','highlands'].includes(r.id)){
  const o=get('bridge');o.approaches=[{id:'repair',name:'Réparer',condition:all(d('travail',6),d('science',3)),rewards:[prep('ouvrage')],rewardLabel:'Ouvrage'},{id:'force',name:'Traverser de force',condition:d('guerre',5),rewards:[prep('ouvrage')],successDamage:2,rewardLabel:'Ouvrage · 2 blessures à la réussite'}];
  get('quarry').rewards=[prep('ouvrage')];
 }
 if(r.id==='oasis'){
  get('quarry').approaches=[{id:'quick',name:'Extraire au plus vite',condition:d('travail',5),rewards:[food(2)],rewardLabel:'+2 vivres'},{id:'patient',name:'Consolider le puits',condition:{type:'hold',rule:d('travail',4),turns:2},rewards:[food(4)],rewardLabel:'+4 vivres'}];delete get('quarry').threat;
  Object.assign(get('spring'),{condition:all(d('travail',4),d('science',2)),rewards:[prep('itineraire')]});
  Object.assign(get('escort'),{condition:all({type:'members',min:2},{type:'hp',amount:5}),rewards:[{type:'recruit-offer'}]});
 }
 if(r.id==='ruins')get('stelae').condition=all(d('science',6),d('travail',3));
 if(r.id==='canaan'){
  get('passage').approaches=[{id:'fight',name:'Combattre',condition:d('guerre',9),rewards:[prep('passage'),{type:'reduce-main',amount:2}],rewardLabel:'Passage · seuil principal −2'},{id:'negotiate',name:'Négocier',condition:d('science',7),suppliesCost:2,rewards:[prep('passage'),{type:'reduce-main',amount:2}],rewardLabel:'Passage · seuil principal −2'}];
 }
 for(const o of r.encounters){
  if(o.approaches){o.condition={type:'any',rules:o.approaches.map(a=>a.condition)};o.rewardLabel='Approches au choix';}
  if(o.threat?.type==='site-danger')o.threatLabel=`Sur cet objectif : dès la ${o.threat.from}e résolution occupée incomplète, 1 blessure au plus robuste.`;
  if(o.threat?.type==='increase-threshold')o.threatLabel='Sur cet objectif : après 2 résolutions occupées incomplètes, seuil +1 (maximum +2).';
  if(o.successDamage)o.threatLabel+=` À la réussite : répartir ${o.successDamage} blessure(s).`;
 }
 const [title,condition,from,target,rewards]=exceptional[r.id];
 const flavors={'salt-region':'Les roues ploient sous les provisions. Quelques bras de plus pourraient assurer les prochains départs.',marsh:'Sur les hautes digues, une toiture attend ceux qui sauront la remettre debout.',pass:'Au-dessus du vide, le grand treuil réclame autant de force que de patience.',oasis:'Des puits lointains restent accessibles à qui peut guider et défendre le convoi.',ruins:'Sous la poussière, les anciens outils attendent encore des mains capables de les comprendre.',highlands:'Un refuge domine les nuages. Il faut parvenir jusque-là avant de pouvoir reprendre souffle.',canaan:'Devant le seuil, la caravane peut encore chercher les mots qui ouvriront les portes.'};
 const ex={flavorText:flavors[r.id],id:'exceptional',kind:'secondary',exceptional:true,title,condition,rewards,threat:{type:'site-danger',from,target,amount:1},threatLabel:`Sur cet objectif : dès la ${from}e résolution occupée incomplète, 1 blessure au plus ${target==='fragile'?'fragile':'robuste'}.`};
 const initial=r.id==='salt-region'?['stelae','bridge','granary']:['marsh','ruins','canaan'].includes(r.id)?['bridge','stelae','granary']:r.id==='oasis'?['stelae','passage','granary']:['passage','bridge','granary'];
 r.encounters=[...initial.map(get),ex,...r.encounters.filter(o=>!initial.includes(o.id))];
 return r;
}
