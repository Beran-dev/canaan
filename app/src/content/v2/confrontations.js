const domain = (domain, amount) => ({ type: "domain", domain, amount });
const all = (...rules) => ({ type: "all", rules });
const supply = amount => ({ type: "gain-supplies", amount });
const fact = key => ({ type: "campaign-fact", key });
const preparation = tag => ({ type: "preparation", tag });
const gear = (domain, amount) => ({ type: "equip-offer", domain, amount, slots: 2 });
const care = remaining => ({ type: "heal-offer", remaining, allocations: {}, perMemberCap: 2 });
const site = (id, title, condition, rewards, rewardLabel, danger = false, extra = {}) => ({
  id, title, kind: "secondary", condition, rewards, rewardLabel, bornTurn: 0,
  ...(danger ? { threat: { type: "site-danger", from: 1, target: "robust" } } : {}),
  threatLabel: danger ? "Incomplet : 1 blessure au plus robuste de ce groupe" : "Aucun danger local", ...extra,
});
const main = (id, title, amount, rewards, dangers, flavorText, rewardLabel) => ({ id, title, kind: "main", condition: { type: "total", amount }, rewards, dangers, flavorText, rewardLabel });
const antagonist = (id, title, condition, rewards = [supply(2)], extra = {}) => ({ id, title, kind: "antagonist", globalThreat: true, condition, rewards, rewardLabel: "+2 vivres · opposition locale neutralisée", threatLabel: "Tant qu’actif : 1 blessure au plus robuste du principal après chaque tour sans départ", ...extra });

export const CONFRONTATION_REGIONS = {
  "quarry-captives": {
    id: "quarry-captives", name: "La carrière des captifs",
    opening: "Les captifs ont gardé leurs outils et leurs savoirs. Ils préparent leur sortie entre les terrasses de calcaire, mais les accès restent aux mains de Bérak.",
    ending: "La rampe est praticable. Des familles rejoignent le refuge ; des artisans volontaires peuvent accompagner la caravane. Leur connaissance des chantiers de Canaan est conservée pour le retour.",
    main: main("quarry-exit", "Ouvrir la carrière et organiser la sortie", 25, [fact("captifs-liberes"), { type: "campaign-recruit-offer", pool: ["ruins-mason", "marsh-builder"] }], { entry: "rampe" }, "Entre les terrasses, la rampe doit porter les outils, les charges et ceux qui marchent lentement.", "Captifs libérés · un artisan volontaire au choix, facultatif"),
    antagonist: antagonist("berak-quarry", "Bérak, maître de la carrière", all(domain("guerre", 7), domain("travail", 4))),
    encounters: [
      site("ramp-braces", "Les étais de la rampe", domain("travail", 5), [preparation("rampe")], "Supprime les blessures d’entrée du principal", true, { tags: ["ouvrage"] }),
      site("tool-store", "La réserve des outils", domain("science", 5), [gear("travail", 1)], "Équipement Travail +1 pour un participant", true),
      site("workers-cistern", "La citerne des ouvriers", domain("travail", 4), [supply(4)], "+4 vivres partagés"),
      site("service-gallery", "La galerie de service", all(domain("travail", 10), domain("science", 5)), [{ type: "reduce-main", amount: 4 }, gear("travail", 2)], "Seuil principal −4 · équipement Travail +2", true, { exceptional: true, tags: ["ouvrage"] }),
    ],
  },
  "water-sanctuary": {
    id: "water-sanctuary", name: "Le sanctuaire des eaux",
    opening: "Les gardiens humains donnent déjà à boire. L’ange du bassin refuse encore sa protection aux arrivants, prenant leur fuite pour une rupture du serment.",
    ending: "Le bassin de bronze est confié à ceux qui entretiendront la source du refuge.",
    main: main("sanctuary-shelter", "Mettre les arrivants à l’abri", 24, [fact("bassin-confie"), care(4)], { wave: { period: 3, target: "robust", mainOnly: true, mainProtection: "derivation" } }, "Autour des bassins, les gardiens distribuent l’eau. Les arrivants attendent encore un abri sous la protection de l’ange.", "Bassin confié au refuge · 4 soins à répartir"),
    antagonist: antagonist("basin-angel", "L’ange du bassin", all(domain("science", 8), domain("travail", 3))),
    encounters: [
      site("small-channel", "Le petit canal", domain("travail", 5), [preparation("derivation")], "Protège le principal des vagues", true, { tags: ["ouvrage"] }),
      site("linen-room", "La salle des linges", domain("science", 4), [{ ...care(4), participantsOnly: true }], "4 soins aux participants survivants"),
      site("settling-pool", "Le bassin de décantation", domain("travail", 4), [supply(4)], "+4 vivres"),
      site("cliff-conduits", "Les conduites de la paroi", all(domain("travail", 9), domain("science", 6)), [supply(6), { type: "shield-offer" }], "+6 vivres · protection pour un membre", true, { exceptional: true, tags: ["ouvrage"] }),
    ],
  },
  "pass-fortress": {
    id: "pass-fortress", name: "La forteresse du col",
    opening: "Les défenseurs connaissent les chemins du retour, mais leurs familles sont encore assiégées. La commandante ne peut pas les abandonner pour rejoindre la caravane.",
    ending: "Une voie de ravitaillement est ouverte. Les montagnards promettent guides et relais sans dégarnir leurs foyers ; leur alliance et les protections ajustées accompagneront la suite.",
    main: main("fortress-supply", "Briser le siège et rouvrir le ravitaillement", 27, [fact("alliance-du-col"), gear("guerre", 2)], { wave: { period: 2, target: "robust", mainOnly: true, mainProtection: "poterne" } }, "La poterne donne sur le versant où attendent les porteurs. Les défenseurs doivent tenir le passage le temps de faire entrer les charges.", "Alliance du col · équipement Guerre +2 pour un participant"),
    antagonist: antagonist("siege-chief", "Le chef des assiégeants", all(domain("guerre", 9), domain("science", 3))),
    encounters: [
      site("mule-postern", "La poterne des mulets", domain("science", 5), [preparation("poterne")], "Protège le principal des vagues", true),
      site("repair-forge", "La forge de réparation", domain("travail", 5), [gear("guerre", 1)], "Équipement Guerre +1", true, { tags: ["ouvrage"] }),
      site("fort-cistern", "La citerne du fort", domain("travail", 4), [{ ...care(4), participantsOnly: true }], "4 soins aux participants survivants"),
      site("slope-convoy", "Le convoi du versant", all(domain("travail", 8), domain("guerre", 7)), [supply(6), { type: "reduce-main", amount: 3 }], "+6 vivres · seuil principal −3", true, { exceptional: true }),
    ],
  },
  "oath-house": {
    id: "oath-house", name: "La maison du serment",
    opening: "Le Dépositaire craint qu’un nouveau maître remplace les occupants. La maison est habitée ; ses témoins demandent ce que deviendra leur serment après la victoire.",
    ending: "Le sceau est confié à la caravane en présence des témoins. Les témoins accompagneront l’appel au serment au nom des habitants.",
    main: main("oath-trust", "Protéger la maison et obtenir la confiance", 23, [fact("sceau-confie"), gear("science", 1)], { growth: { amount: 1, cap: 3, protection: "vantail", protectedCap: 1 } }, "Les occupants se rapprochent de la maison. À l’intérieur, les témoins attendent un accord avec le Dépositaire ; le vantail tient encore de travers.", "Sceau confié · équipement Science +1 pour un participant"),
    antagonist: antagonist("oath-depositary", "L’opposition du Dépositaire", all(domain("science", 7), domain("travail", 5)), [fact("depositaire-convaincu")], { pressure: "doubt", rewardLabel: "Confiance du Dépositaire · fin de sa pression sur le seuil", threatLabel: "Tant que l’opposition demeure : seuil principal +1 par tour sans départ, au plus +2 ; aucune blessure" }),
    encounters: [
      site("broken-door", "Le vantail disjoint", domain("travail", 5), [preparation("vantail")], "Limite les prochaines hausses du principal", true, { tags: ["ouvrage"] }),
      site("wet-tablets", "Les tablettes humides", domain("science", 5), [{ type: "shield-offer" }], "Protection pour un membre", false, { threat: { type: "increase-threshold", from: 2, cap: 2 }, threatLabel: "Après deux tours occupés : seuil local +1, au plus +2" }),
      site("courtyard-kitchen", "La cuisine de la cour", domain("travail", 4), [supply(4)], "+4 vivres"),
      site("depositaries-store", "La réserve des dépositaires", all(domain("science", 10), domain("travail", 5)), [gear("science", 2), supply(3)], "Équipement Science +2 · +3 vivres", false, { exceptional: true, threat: { type: "increase-threshold", from: 2, cap: 2 }, threatLabel: "Après deux tours occupés : premier seuil local +1, au plus +2" }),
    ],
  },
  "pursuer-camp": {
    id: "pursuer-camp", name: "Le camp du poursuivant",
    opening: "Des relais, des messagers et des listes de familles entretiennent la poursuite. Défaire un chef ne suffit pas à démanteler ce dispositif.",
    ending: "Les relais sont démantelés et les listes mises hors de portée. La caravane emporte les renseignements sur les routes et les familles de Canaan.",
    main: main("pursuit-network", "Démanteler les relais et protéger les familles", 26, [fact("poursuite-demantelee"), supply(4)], { entry: "relais" }, "Les messagers passent d’un relais à l’autre. Dans les tentes, les listes permettent aux poursuivants de retrouver les familles.", "Poursuite démantelée · renseignements conservés · +4 vivres"),
    antagonist: antagonist("pursuit-command", "Sévra et son état-major", all(domain("guerre", 8), domain("science", 5))),
    encounters: [
      site("horse-relay", "Le relais des chevaux", domain("guerre", 6), [preparation("relais")], "Supprime les blessures d’entrée du principal", true),
      site("supply-wagon", "Le fourgon de ravitaillement", domain("guerre", 5), [supply(5)], "+5 vivres", true),
      site("map-tent", "La tente des cartes", domain("science", 5), [gear("science", 1)], "Équipement Science +1", false, { threat: { type: "increase-threshold", from: 2, cap: 2 }, threatLabel: "Après deux tours occupés : seuil local +1, au plus +2" }),
      site("wagon-yard", "Le parc des chariots", all(domain("travail", 9), domain("guerre", 6), { type: "members", min: 2 }), [gear("travail", 2), supply(5)], "Équipement Travail +2 · +5 vivres", true, { exceptional: true, tags: ["ouvrage"] }),
    ],
  },
};
