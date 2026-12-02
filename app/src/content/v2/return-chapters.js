const domain = (domain, amount) => ({ type: "domain", domain, amount });
const fact = key => ({ type: "campaign-fact", key });
const gear = (domain, amount) => ({ type: "equip-offer", domain, amount, slots: 2 });
const supplies = amount => ({ type: "gain-supplies", amount });
const site = (id, title, condition, rewards, rewardLabel, danger = false, extra = {}) => ({
  id, title, kind: "secondary", condition, rewards, rewardLabel,
  ...(danger ? { threat: { type: "site-danger", from: 1, target: "robust" } } : {}),
  threatLabel: danger ? "Incomplet : 1 blessure au plus robuste de ce groupe" : "Aucun danger local", ...extra,
});
const antagonist = (id, title, condition) => ({ id, title, kind: "antagonist", globalThreat: true, condition,
  rewards: [supplies(2), fact(id + "-neutralise")], rewardLabel: "+2 vivres · opposition locale neutralisée",
  threatLabel: "Tant qu’actif : 1 blessure au plus robuste du principal après chaque tour sans départ" });
export const RETURN_CHAPTERS = ["meren-archives", "remat-crossing"];
export const RETURN_REGIONS = {
  "meren-archives": {
    id: "meren-archives", name: "Les archives de Méren",
    opening: "Édran détruit les dépositions qui engagent les gardiens envers les habitants. Des témoins attendent entre les salles fragilisées ; les sauver compte autant que les tablettes.",
    ending: "Les témoins et le noyau des preuves ont quitté les archives. La caravane rejoint les groupes qui attendent de franchir Rémat.",
    main: { id: "archives-rescue", title: "Sauver les témoins et les preuves", kind: "main", condition: { type: "all", rules: [{ type: "total", amount: 29 }, { type: "domain", domain: "science", amount: 8 }] },
      rewards: [fact("preuves-sauvees")], rewardLabel: "Témoins et noyau de preuves sauvés · choix des moyens emportés",
      dangers: { entry: "galeries" }, threatLabel: "Entrée : −1 PV par entrant ; les plans des galeries suppriment ce coût" },
    antagonist: antagonist("edran", "Édran, gardien des archives", { type: "all", rules: [domain("science", 8), domain("guerre", 4)] }),
    encounters: [
      site("gallery-plans", "Les plans des galeries", domain("science", 5), [{ type: "preparation", tag: "galeries" }], "Supprime les blessures d’entrée du principal", false, { threat: { type: "increase-threshold", from: 2, cap: 2 }, threatLabel: "Après deux tours occupés : seuil +1, au plus +2" }),
      site("copyists-workshop", "L’atelier des copistes", domain("science", 5), [gear("science", 2)], "Équipement Science +2 pour un participant"),
      site("archive-cistern", "La citerne de la cour", domain("travail", 4), [supplies(4)], "+4 vivres", true, { tags: ["ouvrage"] }),
      site("builders-depot", "Le dépôt des bâtisseurs", { type: "all", rules: [domain("travail", 10), domain("science", 6)] }, [gear("travail", 2), gear("science", 2)], "Deux offres distinctes : Travail +2 puis Science +2", true, { exceptional: true, tags: ["ouvrage"] }),
    ],
  },
  "remat-crossing": {
    id: "remat-crossing", name: "Les hauts de Rémat",
    opening: "Les alliés arrivent avec leurs blessés, leurs bêtes et leurs charges. La Veilleuse garde la frontière comme si elle comptait davantage que ceux qu’elle devait protéger.",
    ending: "Les groupes et leurs charges ont franchi la crête. Au-dessus des nuages, on reconnaît enfin le lac de Canaan. Les terres et la ville sont désormais à portée de la caravane.",
    main: { id: "alliance-crossing", title: "Faire passer les groupes et leurs charges", kind: "main", condition: { type: "all", rules: [{ type: "total", amount: 31 }, { type: "domain", domain: "travail", amount: 10 }] },
      rewards: [fact("alliance-passee")], rewardLabel: "Groupes et charges passés · choix de l’organisation du retour",
      dangers: { wave: { period: 2, target: "robust", mainOnly: true, mainProtection: "cordes" } }, threatLabel: "Tous les deux tours : 1 blessure au plus robuste du principal ; les cordes le protègent" },
    antagonist: antagonist("veilleuse", "La Veilleuse du col", { type: "all", rules: [domain("guerre", 9), domain("science", 5)] }),
    encounters: [
      site("rope-anchors", "Les prises de corde", domain("travail", 6), [{ type: "preparation", tag: "cordes" }], "Protège le principal des vagues", true, { tags: ["ouvrage"] }),
      site("shepherd-shelter", "L’abri de bergers", domain("travail", 4), [{ type: "heal-offer", remaining: 4, allocations: {}, perMemberCap: 2, participantsOnly: true }], "4 soins aux participants, maximum 2 chacun"),
      site("fallen-markers", "Les balises renversées", domain("science", 5), [{ type: "reduce-main", amount: 3 }], "Seuil principal −3", true),
      site("ledge-winch", "Le treuil de la corniche", { type: "all", rules: [domain("travail", 11), domain("guerre", 6)] }, [{ type: "reduce-main", amount: 5 }, gear("travail", 2)], "Seuil principal −5 · équipement Travail +2", true, { exceptional: true, tags: ["ouvrage"] }),
    ],
  },
};
