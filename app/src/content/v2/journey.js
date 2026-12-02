import { applyRegionalPersonality, REGION_PERSONALITIES } from './regional-personalities.js';
import { refactorObjectives } from './objectives-refactor.js';
import { saltRegion } from "./salt-region.js";
import { diversifyRegion } from "./expedition-diversity.js";

export const JOURNEY_RULESET = "canaan.v2.journey.11";
export const CAMP = Object.freeze({ supplies: 3, healing: 4, recoveredHp: 1 });
const domain = (name, amount) => ({ type: "domain", domain: name, amount });
const preparation = (tag) => ({ type: "preparation", tag });
function region(id, name, mainTitle, influence, tags) {
  const result = structuredClone(saltRegion.region);
  Object.assign(result, { id, name });
  result.main.title = mainTitle;
  result.main.condition.rules = [
    { type: "preparations", tags, amount: 2 },
    { type: "total", amount: influence },
  ];
  return result;
}
const salt = region(
  "salt-region",
  "Plaine de sel",
  "Franchir les salines",
  16,
  ["passage", "ouvrage", "itineraire"],
);
const marsh = region(
  "marsh",
  "Marais des exilés",
  "Trouver les digues sûres",
  14,
  ["ouvrage", "itineraire"],
);
const pass = region("pass", "Défilé des veilleurs", "Ouvrir le défilé", 18, [
  "passage",
  "ouvrage",
]);
const canaan = region("canaan", "Portes de Canaan", "Atteindre Canaan", 20, [
  "passage",
  "ouvrage",
  "itineraire",
]);
const encounter = (r, id) => r.encounters.find((o) => o.id === id);
Object.assign(encounter(marsh, "granary"), {
  title: "Réserve des roseaux",
  condition: domain("travail", 5),
  rewards: [
    { type: "gain-supplies", amount: 3 },
    { type: "heal-offer", remaining: 2, allocations: {} },
  ],
  rewardLabel: "+3 vivres · 2 soins",
});
Object.assign(encounter(marsh, "bridge"), {
  title: "Digues fragiles",
  condition: {
    type: "all",
    rules: [
      domain("travail", 5),
      domain("science", 2),
      { type: "members", min: 2 },
    ],
  },
  threat: { type: "occupied-damage", from: 2, amount: 1 },
  threatLabel: "Dès le 2e tour occupé : 1 blessure",
});
Object.assign(encounter(marsh, "stelae"), {
  title: "Lueurs des passeurs",
  condition: {
    type: "all",
    rules: [domain("science", 6), { type: "members", min: 1 }],
  },
});
Object.assign(encounter(marsh, "passage"), {
  title: "Barque des naufragés",
  condition: {
    type: "all",
    rules: [
      { type: "members", min: 2 },
      { type: "hp", amount: 5 },
    ],
  },
  rewards: [
    preparation("itineraire"),
    { type: "heal-offer", remaining: 3, allocations: {} },
  ],
  rewardLabel: "Itinéraire · 3 soins",
  threat: { type: "occupied-damage", from: 2, amount: 1 },
  threatLabel: "Dès le 2e tour occupé : 1 blessure",
});
encounter(marsh, "quarry").title = "Atelier sur pilotis";
encounter(marsh, "escort").title = "Refuge des exilés";
encounter(marsh, "spring").title = "Eau des lentilles";
encounter(marsh, "altar").title = "Sanctuaire des brumes";
Object.assign(encounter(pass, "passage"), {
  title: "Barrage des sentinelles",
  condition: domain("guerre", 8),
});
Object.assign(encounter(pass, "bridge"), {
  title: "Treuil de la falaise",
  condition: {
    type: "all",
    rules: [domain("travail", 6), domain("guerre", 3)],
  },
});
Object.assign(encounter(pass, "granary"), {
  title: "Vivres sous escorte",
  condition: {
    type: "all",
    rules: [domain("guerre", 5), { type: "hp", amount: 4 }],
  },
  rewards: [{ type: "gain-supplies", amount: 3 }],
  rewardLabel: "+3 vivres",
});
encounter(pass, "stelae").title = "Signaux du sommet";
encounter(pass, "quarry").title = "Contreforts de pierre";
encounter(pass, "escort").title = "Dernière cordée";
encounter(pass, "spring").title = "Citerne de la paroi";
encounter(pass, "altar").title = "Autel du col";
Object.assign(encounter(canaan, "passage"), {
  title: "Gardes de la porte",
  condition: domain("guerre", 9),
});
Object.assign(encounter(canaan, "bridge"), {
  title: "Réparer les remparts",
  condition: {
    type: "all",
    rules: [domain("travail", 7), domain("science", 4)],
  },
});
encounter(canaan, "granary").title = "Greniers des portes";
encounter(canaan, "stelae").title = "Archives du seuil";
encounter(canaan, "quarry").title = "Dernier ouvrage";
encounter(canaan, "escort").title = "Accueillir les réfugiés";
encounter(canaan, "spring").title = "Fontaine des portes";
encounter(canaan, "altar").title = "Serment de l’aube";

// Authored middle stages use the same extensible encounter mechanics.
const oasis = region("oasis", "Oasis des mirages", "Retrouver la piste", 17, [
  "passage",
  "itineraire",
]);
const ruins = region(
  "ruins",
  "Cité ensevelie",
  "Ouvrir les portes oubliées",
  18,
  ["ouvrage", "itineraire"],
);
const highlands = region("highlands", "Hauts plateaux", "Passer la crête", 19, [
  "passage",
  "ouvrage",
]);
function rename(r, titles) {
  r.encounters.forEach((o, i) => (o.title = titles[i]));
}
rename(oasis, [
  "Récolte des palmiers",
  "Caravane des puits",
  "Canaux asséchés",
  "Étoiles du désert",
  "Puits effondré",
  "Nomades égarés",
  "Eau des mirages",
  "Sanctuaire du sable",
]);
rename(ruins, [
  "Réserves enfouies",
  "Porte scellée",
  "Galerie des artisans",
  "Archives de poussière",
  "Atelier oublié",
  "Survivants des ruines",
  "Citerne antique",
  "Autel des anciens",
]);
rename(highlands, [
  "Provisions de la corniche",
  "Sentier des cordées",
  "Passerelle du vent",
  "Balises des sommets",
  "Abri de pierre",
  "Dernière ascension",
  "Source des neiges",
  "Autel des vents",
]);
Object.assign(encounter(oasis, "granary"), {
  condition: domain("travail", 6),
  rewards: [{ type: "gain-supplies", amount: 5 }],
  rewardLabel: "+5 vivres",
});
Object.assign(encounter(oasis, "passage"), {
  condition: {
    type: "all",
    rules: [domain("guerre", 5), { type: "members", min: 2 }],
  },
  rewards: [preparation("passage"), { type: "gain-supplies", amount: 1 }],
  rewardLabel: "Passage · +1 vivre",
});
Object.assign(encounter(oasis, "stelae"), { condition: domain("science", 8) });
Object.assign(encounter(oasis, "spring"), {
  rewards: [
    { type: "gain-supplies", amount: 1 },
    { type: "early-supplies", beforeTurn: 4, amount: 3 },
  ],
  rewardLabel: "+1 vivre · +3 avant le tour 4",
});
Object.assign(encounter(ruins, "granary"), {
  condition: {
    type: "all",
    rules: [domain("travail", 4), domain("science", 3)],
  },
  rewards: [{ type: "gain-supplies", amount: 2 }],
  rewardLabel: "+2 vivres",
});
Object.assign(encounter(ruins, "bridge"), {
  condition: {
    type: "all",
    rules: [domain("travail", 6), domain("science", 4)],
  },
  rewards: [
    preparation("ouvrage"),
    { type: "equip-offer", domain: "travail", amount: 2 },
  ],
  rewardLabel: "Ouvrage · équipement Travail +2",
});
Object.assign(encounter(ruins, "stelae"), {
  condition: domain("science", 8),
  rewards: [
    preparation("itineraire"),
    { type: "equip-offer", domain: "science", amount: 2 },
  ],
  rewardLabel: "Itinéraire · équipement Science +2",
});
Object.assign(encounter(highlands, "granary"), {
  condition: {
    type: "all",
    rules: [domain("travail", 6), { type: "hp", amount: 5 }],
  },
  rewards: [{ type: "gain-supplies", amount: 3 }],
  rewardLabel: "+3 vivres",
});
Object.assign(encounter(highlands, "passage"), {
  condition: {
    type: "all",
    rules: [domain("guerre", 8), { type: "hp", amount: 5 }],
  },
});
Object.assign(encounter(highlands, "bridge"), {
  condition: { type: "hold", rule: domain("travail", 7), turns: 2 },
  threat: { type: "hold-damage", amount: 1 },
  threatLabel: "Après la première tenue : 1 blessure",
});
Object.assign(encounter(highlands, "stelae"), {
  condition: domain("science", 8),
});

function freeze(value) {
  Object.freeze(value);
  for (const child of Object.values(value))
    if (child && typeof child === "object" && !Object.isFrozen(child))
      freeze(child);
  return value;
}
export const JOURNEY_REGIONS = freeze(Object.fromEntries(Object.entries({
  "salt-region": salt,
  marsh,
  pass,
  oasis,
  ruins,
  highlands,
  canaan,
}).map(([id, region]) => [id, applyRegionalPersonality(refactorObjectives(diversifyRegion(region)))])));
export const ROUTE_NODES = freeze([
  {
    id: "salt-region",
    depth: 0,
    next: ["marsh", "pass"],
    name: salt.name,
    advantage: "Plusieurs voies pour préparer le départ.",
    risk: "Réserves limitées et affectations irréversibles.",
  },
  {
    id: "marsh",
    depth: 1,
    next: ["oasis", "ruins"],
    name: marsh.name,
    advantage: "Des soins et des protections facultatives pour les digues.",
    risk: "Chaque groupe engagé subit la crue ; Ouvrage et Itinéraire protègent des groupes différents.",
  },
  {
    id: "pass",
    depth: 1,
    next: ["oasis", "ruins"],
    name: pass.name,
    advantage: "Les spécialistes Guerre ravitaillent et équipent la caravane.",
    risk: "Blessure à l’entrée et danger sur le principal ; Passage et Ouvrage les suppriment.",
  },
  {
    id: "oasis",
    depth: 2,
    next: ["highlands"],
    name: oasis.name,
    advantage: "Récoltes abondantes et ravitaillement rapide.",
    risk: "Vagues de chaleur espacées par Itinéraire ; Passage protège le principal.",
  },
  {
    id: "ruins",
    depth: 2,
    next: ["highlands"],
    name: ruins.name,
    advantage: "Équipements Travail et Science +2 à conserver pour la suite.",
    risk: "Coût d’entrée et seuil croissant plafonné ; préparatifs facultatifs.",
  },
  {
    id: "highlands",
    depth: 3,
    next: ["canaan"],
    name: highlands.name,
    advantage: "Derniers équipements avant les portes de Canaan.",
    risk: "Coût d’entrée et gel périodique sur les plus robustes de chaque groupe engagé.",
  },
  {
    id: "canaan",
    depth: 4,
    next: [],
    name: canaan.name,
    advantage:
      "La destination finale, avec les équipements conservés du voyage.",
    risk: "Principal à 22 d’influence, coût d’entrée et seuil croissant ; Itinéraire ralentit la hausse.",
  },
].map(node => ({...node, advantage: REGION_PERSONALITIES[node.id].benefit, risk: REGION_PERSONALITIES[node.id].risk})));
export const routeNode = (id) => ROUTE_NODES.find((node) => node.id === id);

export const JOURNEY_STAGES = Math.max(...ROUTE_NODES.map((n) => n.depth)) + 1;
