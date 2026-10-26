const domain = (name, amount) => ({ type: "domain", domain: name, amount });
const all = (...rules) => ({ type: "all", rules });
const prep = (tag) => ({ type: "preparation", tag });
const food = (amount) => ({ type: "gain-supplies", amount });
const method = (id, name, condition, rewards, extra = {}) => ({ id, name, condition, rewards, ...extra });
function approaches(o, choices) {
  o.approaches = choices;
  o.condition = { type: "any", rules: choices.map((c) => c.condition) };
  o.rewardLabel = "Deux approches · gains selon la méthode choisie";
}

export const TACTICAL_POWERS = [
  { id: "diversion", name: "Diversion", commandCost: 1, exhaustOnUse: true, effects: [{ type: "diversion" }] },
  { id: "forced-march", name: "Marche forcée", commandCost: 1, exhaustOnUse: false, effects: [{ type: "forced-march", amount: 3 }] },
  { id: "presages", name: "Lecture des présages", commandCost: 1, exhaustOnUse: false, effects: [{ type: "order-deck", count: 3 }] },
  { id: "night-work", name: "Travail de nuit", commandCost: 1, exhaustOnUse: true, effects: [{ type: "night-work" }] },
  { id: "careful-preparation", name: "Préparatifs minutieux", commandCost: 1, exhaustOnUse: true, effects: [{ type: "prepare-site", amount: 2 }] },
].map((p) => ({ ...p, type: "power" }));

/** Fixed authored encounters, still a finite reserve and the same route graph. */
export function diversifyRegion(original) {
  const r = structuredClone(original);
  const get = (id) => r.encounters.find((o) => o.id === id);
  if (r.id === "salt-region") {
    const p = get("passage");
    p.title = "Barrage des pillards";
    approaches(p, [
      method("fight", "Combattre", domain("guerre", 7), [prep("passage"), food(2)], { rewardLabel: "Passage · +2 vivres" }),
      method("negotiate", "Négocier", domain("science", 6), [prep("passage"), { type: "reveal-sites", count: 2 }], { suppliesCost: 1, rewardLabel: "Passage · révéler les deux prochains lieux" }),
    ]);
    p.alarm = { after: 3, shortLabel: "−2 vivres, même vide", label: "Après 3 tours : les pillards volent 2 vivres, même sans engagement", effects: [{ type: "lose-supplies", amount: 2 }] };
    const tower = get("stelae");
    Object.assign(tower, { title: "Tour de guet", condition: all(domain("guerre", 4), domain("science", 3)), rewards: [prep("itineraire"), { type: "ward-offer" }], rewardLabel: "Itinéraire · neutraliser une prochaine menace locale", threatLabel: "Aucune menace" });
    delete tower.threat;
  }
  if (r.id === "pass" || r.id === "highlands") {
    const p = get("bridge");
    p.title = r.id === "pass" ? "Passerelle brisée" : "Corniche fissurée";
    approaches(p, [
      method("repair", "Réparer", all(domain("travail", 6), domain("science", 3)), [prep("ouvrage"), food(1)], { rewardLabel: "Ouvrage · +1 vivre" }),
      method("force", "Traverser de force", domain("guerre", 5), [prep("ouvrage")], { successDamage: 2, rewardLabel: "Ouvrage · répartir 2 blessures à la réussite" }),
    ]);
    if (r.id === "pass") {
      get("passage").reinforcements = { cap: 3 };
      get("passage").threatLabel = "Incomplet : 1 blessure · renforts +1 Guerre/tour (max. +3)";
    }
  }
  if (r.id === "oasis") {
    const well = get("quarry");
    well.title = "Puits enseveli";
    approaches(well, [
      method("quick", "Extraire au plus vite", domain("travail", 5), [food(2)], { rewardLabel: "+2 vivres" }),
      method("patient", "Consolider le puits", { type: "hold", rule: domain("travail", 4), turns: 2 }, [food(4)], { rewardLabel: "+4 vivres · tenir deux résolutions" }),
    ]);
    well.tags = ["ravitaillement"];
    delete well.threat;
    well.threatLabel = "Aucune menace locale · choisir entre vitesse et durée";
    Object.assign(get("spring"), { title: "Balise avant la tempête", condition: all(domain("travail", 4), domain("science", 2)), rewards: [prep("itineraire"), { type: "early-ward", beforeTurn: 3 }], rewardLabel: "Itinéraire · protection locale avant le tour 3", threatLabel: "Seule la protection bonus expire" });
  }
  if (r.id === "ruins") {
    Object.assign(get("stelae"), { title: "Archives sous les décombres", condition: all(domain("science", 6), domain("travail", 3)), rewards: [prep("itineraire"), { type: "recover-power-offer" }], rewardLabel: "Itinéraire · placer un pouvoir de défausse au sommet de la pioche", threatLabel: "Aucune menace" });
    delete get("stelae").threat;
    r.encounters.push({ id: "market", kind: "secondary", title: "Marché des caravanes", condition: domain("science", 4), rewards: [{ type: "exchange-power-offer" }], rewardLabel: "Remplacer un pouvoir de la main par un soutien parmi deux", threatLabel: "Échange facultatif · le nouveau pouvoir rejoint la défausse" });
  }
  const schedules = {
    "salt-region": [[3, "Pistes effacées : les stèles encore ouvertes demandent +1 Science", { type: "raise-site", objectiveId: "stelae", domain: "science", amount: 1 }], [5, "Razzia : perdre 1 vivre", { type: "lose-supplies", amount: 1 }]],
    marsh: [[3, "Crue : l’ouvrage encore ouvert demande +1 Travail", { type: "raise-site", objectiveId: "bridge", domain: "travail", amount: 1 }], [5, "Montée des eaux : 1 blessure par groupe engagé dans un ouvrage", { type: "hazard-groups", tag: "ouvrage", amount: 1 }]],
    pass: [[3, "Sentinelles : le barrage encore ouvert demande +1 Guerre", { type: "raise-site", objectiveId: "passage", domain: "guerre", amount: 1 }], [5, "Embuscade : 1 blessure sur chaque passage engagé", { type: "hazard-groups", tag: "passage", amount: 1 }]],
    oasis: [[3, "Les réserves se tarissent : le prochain ravitaillement ouvert donne 2 vivres de moins", { type: "dry-supplies", amount: 2 }], [5, "Chaleur : perdre 1 vivre", { type: "lose-supplies", amount: 1 }]],
    ruins: [[3, "Les archives encore ouvertes deviennent instables", { type: "mark-unstable", objectiveId: "stelae" }], [5, "Éboulement : 2 blessures sur le groupe des archives s’il est encore engagé", { type: "collapse-site", objectiveId: "stelae", amount: 2 }]],
    highlands: [[3, "Vent : le passage encore ouvert demande +1 Guerre", { type: "raise-site", objectiveId: "passage", domain: "guerre", amount: 1 }], [5, "Gel : 1 blessure sur chaque ouvrage engagé", { type: "hazard-groups", tag: "ouvrage", amount: 1 }]],
    canaan: [[3, "Fermeture des portes : le passage encore ouvert demande +1 Guerre", { type: "raise-site", objectiveId: "passage", domain: "guerre", amount: 1 }], [5, "Dernier rationnement : perdre 2 vivres", { type: "lose-supplies", amount: 2 }]],
  };
  r.pressure = (schedules[r.id] ?? []).map(([turn, label, effect], i) => ({ id: `${r.id}-pressure-${i}`, turn, label, effects: [effect] }));
  return r;
}
