/** Strategic benefits are authored in rules; route prose is derived from these definitions. */
export const REGION_PERSONALITIES = Object.freeze({
  'salt-region': {label:'Partir tôt',benefit:'Traversée rapide ; le grand convoi est un détour facultatif.',risk:'Sans Itinéraire, chaque entrant du principal reçoit une blessure.'},
  marsh: {label:'Sécuriser le terrain',benefit:'Une première réussite ouvre la source : 4 soins à répartir dans la caravane.',risk:'Les crues frappent les groupes engagés ; les préparatifs mettent à l’abri des groupes différents.'},
  pass: {label:'Payer le passage',benefit:'Passage pour éviter les blessures d’entrée, Ouvrage pour mettre le principal à l’abri ensuite.',risk:'Forcer épargne du temps mais expose les membres aux blessures.'},
  oasis: {label:'Reconstituer ses forces',benefit:'Le puits propose vivres ou 4 soins ; les nomades offrent une recrue.',risk:'La chaleur et les vivres consommés limitent la durée du séjour.'},
  ruins: {label:'Investir dans la suite',benefit:'Un équipement Science +2 peut être trouvé après une première réussite ; Travail +2 reste disponible ensuite.',risk:'Les portes se referment : le seuil du principal augmente, jusqu’à +4.'},
  highlands: {label:'Éprouver ses acquis',benefit:'Membres préservés, préparatifs et équipements précédents soutiennent la traversée.',risk:'Blessure à l’entrée et gel périodique sur les plus robustes encore engagés.'},
  canaan: {label:'Choisir le moment',benefit:'Gardes : seuil principal −2 ; Audience facultative : −6.',risk:'Chaque tour d’attente augmente le seuil ; les participants libérés doivent être repiochés.'},
});
const d=(domain,amount)=>({type:'domain',domain,amount});
const all=(...rules)=>({type:'all',rules});
const caravanHeal=remaining=>({type:'heal-offer',remaining,allocations:{},perMemberCap:2,participantsOnly:false});
function reserveFirst(r,ids){const initial=r.encounters.slice(0,4),remaining=r.encounters.slice(4);r.encounters=[...initial,...ids.map(id=>remaining.find(o=>o.id===id)).filter(Boolean),...remaining.filter(o=>!ids.includes(o.id))];}
export function applyRegionalPersonality(original){
 const r=structuredClone(original),get=id=>r.encounters.find(o=>o.id===id);
 if(r.id==='marsh'){
  get('spring').rewards=[caravanHeal(4)];
  reserveFirst(r,['spring','escort']);
 }
 if(r.id==='oasis'){
  const well=get('quarry');well.approaches.push({id:'care',name:'Préparer les soins',condition:all(d('science',4),d('travail',3)),rewards:[caravanHeal(4)],rewardLabel:'4 soins pour la caravane'});
  well.condition={type:'any',rules:well.approaches.map(a=>a.condition)};
  const first=['stelae','passage','quarry','exceptional'];r.encounters=[...first.map(get),...r.encounters.filter(o=>!first.includes(o.id))];
  reserveFirst(r,['escort','granary']);
 }
 if(r.id==='ruins'){
  const gate=get('passage');gate.condition=all(d('science',5),d('travail',2));gate.rewards=[{type:'equip-offer',domain:'science',amount:2}];
  delete gate.successDamage;gate.threat={type:'site-danger',from:2,target:'robust',amount:1};gate.threatLabel='Sur cet objectif : dès la 2e résolution occupée incomplète, 1 blessure au plus robuste.';
  reserveFirst(r,['passage','quarry']);
 }
 r.main.personality=REGION_PERSONALITIES[r.id];
 return r;
}
