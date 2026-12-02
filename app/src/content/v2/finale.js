import { adjustInfluence } from "./main-condition.js";
const domain = (domain, amount) => ({ type: "domain", domain, amount });
const fact = key => ({ type: "campaign-fact", key });
const supply = amount => ({ type: "gain-supplies", amount });
const site = (id, title, condition, rewards, rewardLabel, danger = false, extra = {}) => ({ id, title, kind: "secondary", condition, rewards, rewardLabel,
  ...(danger ? { threat: { type: "site-danger", from: 1, target: "robust" } } : {}),
  threatLabel: danger ? "Incomplet : 1 blessure au plus robuste de ce groupe" : "Aucun danger local", ...extra });
const antagonist = (id, title, condition) => ({ id, title, kind: "antagonist", globalThreat: true, condition,
  rewards: [supply(2), fact(id + "-neutralise")], rewardLabel: "+2 vivres · commandement local neutralisé",
  threatLabel: "Tant qu’actif : 1 blessure au plus robuste du principal après chaque tour sans départ" });
export const FINALE_CHAPTERS = ["canaan-lands", "canaan-liberation"];
export const FINALE_REGIONS = {
  "canaan-lands": {
    id: "canaan-lands", name: "Les terres de Canaan",
    opening: "Dans les vergers, les cultivateurs cachent des réserves et connaissent les patrouilles. Ils proposent des accès à la ville, à condition de protéger ceux qui les entretiennent.",
    ending: "Des accès et des abris sont prêts. Les habitants du dehors font passer leurs nouvelles à ceux du dedans ; la caravane approche des portes qu’elle avait quittées.",
    main: { id: "lands-access", title: "Établir les accès et les abris", kind: "main", condition: { type: "all", rules: [{ type: "total", amount: 32 }, { type: "domain", domain: "guerre", amount: 10 }] }, rewards: [fact("acces-etablis")], rewardLabel: "Accès et abris établis · choix de l’approche",
      dangers: { wave: { period: 3, target: "robust", mainOnly: true, mainProtection: "vergers" }, growth: { amount: 1, from: 4, cap: 6 } }, threatLabel: "Tous les trois tours : 1 blessure au plus robuste du principal ; le chemin des vergers le protège ; dès la fin du tour 4 : influence +1/tour, au plus +6" },
    antagonist: antagonist("lands-command", "Le commandement des retranchements", { type: "all", rules: [domain("guerre", 9), domain("travail", 5)] }),
    encounters: [
      site("orchard-path", "Le chemin des vergers", domain("science", 6), [{ type: "preparation", tag: "vergers" }], "Protège le principal des vagues", true),
      site("walled-barn", "La grange murée", domain("travail", 6), [supply(5), fact("stocks-proteges")], "+5 vivres · stocks protégés avec leurs gardiens", true, { tags: ["ouvrage"] }),
      site("messengers-post", "Le poste des messagers", domain("science", 6), [fact("relais-habitants")], "Renseignements habitants : seuil final −1", true),
      site("pump-house", "La maison des pompes", { type: "all", rules: [domain("travail", 11), domain("science", 7)] }, [fact("pompes-reparees"), { type: "reduce-main", amount: 4 }], "Seuil courant −4 · seuil final −2 · remise en eau préparée", true, { exceptional: true, tags: ["ouvrage"] }),
    ],
  },
  "canaan-liberation": {
    id: "canaan-liberation", name: "Canaan occupée",
    opening: "Les habitants ont préparé des signes et des passages. Les alliés reconnaissent les rues. Il faut rouvrir les issues et protéger les quartiers pour rendre la ville à ceux qui l’habitent.",
    ending: "Les portes sont ouvertes. On s’appelle d’une rue à l’autre, les sacs se posent et l’eau revient dans un canal. Sur une place, les habitants du dehors et du dedans distribuent ensemble les semences du prochain printemps.",
    main: { id: "city-liberation", title: "Rendre la ville à ses habitants", kind: "main", condition: { type: "all", rules: [{ type: "total", amount: 36 }, { type: "domain", domain: "guerre", amount: 10 }, { type: "domain", domain: "science", amount: 8 }, { type: "domain", domain: "travail", amount: 10 }] }, rewards: [fact("canaan-liberee")], rewardLabel: "Canaan libérée · quartiers et issues rouverts",
      dangers: { entry: "traverse", growth: { amount: 1, cap: 10, accelerateFrom: 6, acceleratedAmount: 2 } }, threatLabel: "Entrée : −1 PV par entrant, supprimé par la traverse ; influence +1 par tour, puis +2 dès la fin du tour 6, au plus +10" },
    antagonist: antagonist("occupation-command", "Aram, à la tête de l’occupation", { type: "all", rules: [domain("guerre", 10), domain("science", 6)] }),
    encounters: [
      site("inner-passage", "La traverse intérieure", domain("travail", 6), [{ type: "preparation", tag: "traverse" }], "Supprime les blessures d’entrée du principal", true, { tags: ["ouvrage"] }),
      site("dressings-court", "La cour des pansements", domain("science", 5), [{ type: "heal-offer", remaining: 5, allocations: {}, perMemberCap: 2, participantsOnly: true }], "5 soins aux participants, maximum 2 chacun"),
      site("quarter-bells", "Les cloches du quartier", domain("science", 6), [{ type: "reduce-main", amount: 3 }], "Seuil principal −3", true),
      site("workshops-gate", "La porte des ateliers", { type: "all", rules: [domain("travail", 11), domain("guerre", 7)] }, [{ type: "reduce-main", amount: 6 }], "Seuil principal −6 · accès ouvert par les habitants", true, { exceptional: true, tags: ["ouvrage"] }),
    ],
  },
};

/** Concrete, announced aids; none is required to finish an objective. */
export function applyFinaleAids(destination, facts) {
  const lines = [];
  if (destination.id === "canaan-lands") {
    if (facts["alliance-du-col"]) { adjustInfluence(destination.main.condition, -2); lines.push("Les guides du col préparent les accès : seuil principal −2."); }
    if (facts["poursuite-demantelee"]) { destination.encounters[0].condition.amount--; lines.push("Les renseignements du camp aident la reconnaissance : chemin des vergers Science −1."); }
  }
  if (destination.id === "canaan-liberation") {
    for (const [key, amount, text] of [
      ["appel-au-serment", 3, "Le sceau et les témoins délient certains gardiens de l’obéissance à Aram"],
      ["approche-discrete", 2, "L’approche discrète préserve les accès"],
      ["relais-habitants", 1, "Les messagers coordonnent les habitants"],
      ["pompes-reparees", 2, "La maison des pompes rouvre un accès et prépare l’eau"],
    ]) if (facts[key]) { adjustInfluence(destination.main.condition, -amount); lines.push(`${text} : seuil principal −${amount}.`); }
    if (facts["captifs-liberes"]) { destination.encounters[3].condition.rules[0].amount -= 2; lines.push("Les artisans libérés connaissent la porte des ateliers : Travail −2 sur cet exceptionnel."); }
  }
  return lines;
}
