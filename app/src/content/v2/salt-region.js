import { foundationContent } from "./foundation.js";
import { SALT_BALANCE as balance } from "./balance.js";
export const saltRegion = structuredClone(foundationContent);
saltRegion.region.id = "salt-region";
saltRegion.region.main.title = "Franchir les salines";
saltRegion.region.main.threat = { type: "random-member-damage", amount: 1 };
saltRegion.region.main.threatLabel =
  "Chaque fin de tour : 1 blessure à un membre aléatoire de la caravane";
saltRegion.region.main.condition.rules.find((r) => r.type === "total").amount =
  balance.mainInfluence;
const domain = (name, amount) => ({ type: "domain", domain: name, amount });
const preparation = (tag) => ({ type: "preparation", tag });
saltRegion.region.encounters = [
  {
    id: "granary",
    title: "Grenier de sel",
    kind: "secondary",
    condition: domain("travail", balance.granaryWork),
    rewards: [{ type: "gain-supplies", amount: balance.granarySupplies }],
    rewardLabel: `+${balance.granarySupplies} vivres`,
    threatLabel: "Aucune menace",
  },
  {
    id: "passage",
    title: "Passage des pillards",
    kind: "secondary",
    condition: domain("guerre", 7),
    rewards: [
      preparation("passage"),
      { type: "equip-offer", domain: "guerre", amount: 1 },
    ],
    rewardLabel: "Passage · équipement Guerre +1",
    threat: { type: "damage", amount: 1 },
    threatLabel: "Incomplet : 1 blessure au plus robuste",
  },
  {
    id: "bridge",
    title: "Pont suspendu",
    kind: "secondary",
    tags: ["ouvrage"],
    condition: {
      type: "all",
      rules: [
        domain("travail", balance.bridgeWork),
        domain("science", balance.bridgeScience),
      ],
    },
    rewards: [preparation("ouvrage"), { type: "gain-supplies", amount: 1 }],
    rewardLabel: "Ouvrage · +1 vivre",
    threat: { type: "occupied-damage", from: 2, amount: 1 },
    threatLabel: "Dès le 2e tour occupé : 1 blessure",
  },
  {
    id: "stelae",
    title: "Stèles du gué",
    kind: "secondary",
    condition: {
      type: "all",
      rules: [
        domain("science", balance.stelaeScience),
        { type: "members", min: 1 },
      ],
    },
    rewards: [preparation("itineraire"), { type: "scout", count: 2 }],
    rewardLabel: "Itinéraire · préparer la pioche",
    threat: { type: "increase-threshold", from: 2, cap: 2 },
    threatLabel: "Après 2 tours occupés : seuil +1 (max. +2)",
  },
  {
    id: "quarry",
    title: "Carrière instable",
    kind: "secondary",
    tags: ["ouvrage"],
    condition: { type: "hold", rule: domain("travail", 4), turns: 2 },
    rewards: [
      preparation("ouvrage"),
      { type: "equip-offer", domain: "travail", amount: 1 },
    ],
    rewardLabel: "Ouvrage · équipement Travail +1",
    threat: { type: "hold-damage", amount: 1 },
    threatLabel: "Après la première tenue : 1 blessure",
  },
  {
    id: "escort",
    title: "Convoi des blessés",
    kind: "secondary",
    condition: {
      type: "all",
      rules: [
        { type: "members", min: 3 },
        { type: "hp", amount: 7 },
      ],
    },
    rewards: [
      preparation("passage"),
      { type: "heal-offer", remaining: 2, allocations: {} },
      { type: "recruit-offer" },
    ],
    rewardLabel: "Passage · 2 soins · recruter 1 membre au choix",
    threatLabel: "Aucune menace",
  },
  {
    id: "spring",
    title: "Source éphémère",
    kind: "secondary",
    condition: { type: "total", amount: 8 },
    rewards: [
      { type: "gain-supplies", amount: 2 },
      {
        type: "early-supplies",
        beforeTurn: balance.springBonusBeforeTurn,
        amount: 1,
      },
    ],
    rewardLabel: `+2 vivres · +1 avant le tour ${balance.springBonusBeforeTurn}`,
    threatLabel: "Seul le bonus expire",
  },
  {
    id: "altar",
    title: "Autel de l’aube",
    kind: "secondary",
    condition: { type: "any", rules: [domain("science", 5), { type: "paid" }] },
    rewards: [preparation("itineraire"), { type: "support-offer" }],
    rewardLabel: "Itinéraire · pouvoir de soutien au choix",
    threatLabel: "Alternative : payer 2 vivres",
    payment: 2,
  },
];
for (const card of saltRegion.cards) {
  if (card.type === "power" && card.effects[0].type === "boost")
    card.effects[0].amount = balance.reinforcement;
  if (card.id === "m1") card.talent = "guardian";
  if (card.id === "m5") card.talent = "archivist";
  if (card.id === "m9") card.talent = "artisan";
}
