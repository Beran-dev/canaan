import { FINALE_CHAPTERS, FINALE_REGIONS } from "./finale.js";
import { saltRegion } from "./salt-region.js";
import { CONFRONTATION_REGIONS } from "./confrontations.js";
import { RETURN_CHAPTERS, RETURN_REGIONS } from "./return-chapters.js";
export const CAMPAIGN_RETURN_PATH = [...RETURN_CHAPTERS, ...FINALE_CHAPTERS];
export { RETURN_CHAPTERS };

export const CAMPAIGN_RULESET = "campaign.8-foresight-dev";
export const CAMPAIGN_CHAPTERS = ["canaan-siege", "sarel-flight", "tazir-refuge"];
export const CAMPAIGN_CONFRONTATIONS = [
  { id: "quarry-captives", name: "La carrière des captifs", purpose: "Libérer ceux qui savent bâtir et réparer." },
  { id: "water-sanctuary", name: "Le sanctuaire des eaux", purpose: "Obtenir l’aide sacrée qui protégera le refuge." },
  { id: "pass-fortress", name: "La forteresse du col", purpose: "Rassembler des alliés sans leur demander d’abandonner les leurs." },
  { id: "oath-house", name: "La maison du serment", purpose: "Obtenir le sceau sans se l’approprier par la force." },
  { id: "pursuer-camp", name: "Le camp du poursuivant", purpose: "Couper les relais qui entretiennent la poursuite." },
];
export const campaignRouteLabel = () => CAMPAIGN_CHAPTERS.map(id => CAMPAIGN_REGIONS[id].name).join(" → ");
export const campaignPlayableCount = () => CAMPAIGN_CHAPTERS.length + CAMPAIGN_CONFRONTATIONS.length + CAMPAIGN_RETURN_PATH.length;
export const availableConfrontations = state => CAMPAIGN_CONFRONTATIONS.filter(c => !state.campaign.confrontations.includes(c.id));
export function campaignAntagonistTitle(state, region) {
  if (region.id === "canaan-lands") return state.campaign.facts["sevra-morte"] || state.campaign.facts["sevra-neutralisee"] ? "Les officiers des retranchements" : "Sévra, au commandement des retranchements";
  if (region.id === "canaan-liberation" && (state.campaign.facts["aram-mort"] || state.campaign.facts["aram-neutralise"])) return "Le conseil des officiers de l’occupation";
  return region.id === "pursuer-camp" && (state.campaign.facts["sevra-neutralisee"] || state.campaign.facts["sevra-morte"]) ? "L’état-major de la poursuite" : region.antagonist.title;
}
export function campaignFactLines(facts) {
  const labels = {
    "aram-neutralise": "L’assaut d’Aram a été désorganisé ; son commandement local est hors d’action.",
    "sevra-neutralisee": "Le réseau de poursuite de Sévra a été neutralisé.",
    "toits-ouverts": "Les toits ont ouvert une issue à l’abri de l’accès exposé.",
    "pain-emporte": "Les dernières fournées ont été emportées.",
    "outils-emportes": "Les outils du charron ont rejoint la caravane.",
    "magasins-evacues": "Les magasins du canal ont été évacués.",
    "bac-repare": "Le grand bac a été remis en service.",
    "digue-rompue": "La digue a été rompue pour barrer la poursuite ; ce passage reste à réparer.",
    "digue-preservee": "Le passage de la digue a été préservé ; les passeurs ont reçu des vivres pour le détour.",
    "prevot-neutralise": "Le Prévôt ne peut plus livrer les noms des voyageurs aux occupants.",
    "canal-degage": "Un canal secondaire a été dégagé avec les habitants de Tazir.",
    "outres-reparees": "L’atelier a réparé et rempli des outres pour la route.",
    "depots-partages": "Une part des dépôts a été partagée avec la caravane avant son départ.",
    "distributeurs-soutenus": "La caravane a ravitaillé les distributeurs d’eau et pris le temps de soigner son groupe.",
    "acces-etablis": "Les habitants ont préparé les accès et les abris de l’approche.",
    "stocks-proteges": "Les stocks des fermes ont été protégés avec leurs gardiens.",
    "relais-habitants": "Les messagers du dehors et du dedans coordonnent leurs signes.",
    "pompes-reparees": "La maison des pompes prépare le retour de l’eau dans les quartiers.",
    "approche-discrete": "Les accès de l’approche discrète ont été préservés.",
    "familles-abritees": "Les familles de la ferme fortifiée ont rejoint les abris.",
    "appel-au-serment": "Le sceau et les témoins ont délié certains gardiens de l’obéissance à Aram ; les habitants ont encore dû ouvrir leurs rues.",
    "canaan-liberee": "Canaan est rendue à ses habitants. Les semences sont partagées entre ceux du dehors et du dedans.",
    "lands-command-neutralise": "Le commandement des retranchements a été neutralisé.",
    "occupation-command-neutralise": "Le commandement de l’occupation a été isolé.",
    "preuves-sauvees": "Les témoins et le noyau des preuves sont sauvés.",
    "temoins-accompagnes": "Les témoins ont été accompagnés et soignés.",
    "copies-emportees": "Des copies utilisables accompagnent les preuves essentielles.",
    "archives-etayees": "Les artisans libérés ont étayé les archives.",
    "alliance-passee": "Les groupes alliés et leurs charges ont franchi Rémat.",
    "groupes-rassembles": "Les groupes restent rassemblés après la traversée.",
    "voies-reparties": "Les groupes se répartissent les voies et les réserves pour l’approche.",
    "edran-neutralise": "Édran ne peut plus détruire les dépositions sauvées.",
    "veilleuse-neutralise": "La Veilleuse a cessé de s’opposer au passage.",
    "captifs-liberes": "Les captifs ont quitté la carrière ; leurs savoirs et les accès des chantiers de Canaan sont conservés.",
    "bassin-confie": "Le bassin de bronze a été confié au refuge et à ceux qui entretiennent sa source.",
    "alliance-du-col": "Les montagnards ont promis guides et relais sans abandonner leurs familles.",
    "sceau-confie": "Le sceau est confié à la caravane pour appeler au serment au nom des habitants, devant ses témoins.",
    "depositaire-convaincu": "Le Dépositaire a accordé sa confiance, sans violence à son encontre.",
    "poursuite-demantelee": "Le réseau de poursuite est démantelé et les renseignements pour le retour sont conservés.",
  };
  const remaining = { "aram-siege-depart": "Aram tenait encore ses positions lorsque la caravane a quitté la ville.", "sevra-pursuit-depart": "Sévra commandait encore les poursuivants sur les digues au départ de la caravane.", "tazir-provost-depart": "Le refuge accueille les familles ; le Prévôt est toujours en fonction." };
  return Object.entries(facts).flatMap(([key, value]) => labels[key] ? [labels[key]] : remaining[key] && value === "actif-au-depart" ? [remaining[key]] : []);
}
export const CAMPAIGN_DIFFICULTIES = {
  normal: { suppliesStart: 9, threshold: 0 },
  hard: { suppliesStart: 7, threshold: 2 },
  extreme: { suppliesStart: 5, threshold: 4 },
};
const domain = (domain, amount) => ({ type: "domain", domain, amount });
const supply = amount => ({ type: "gain-supplies", amount });
const equip = (domain, amount) => ({ type: "equip-offer", domain, amount, slots: 2 });
const fact = key => ({ type: "campaign-fact", key });
const site = (id, title, condition, rewards, rewardLabel, danger = false) => ({
  id, title, kind: "secondary", condition, rewards, rewardLabel,
  ...(danger ? { threat: { type: "site-danger", from: 1, target: "robust" } } : {}),
  threatLabel: danger ? "Incomplet : 1 blessure au plus robuste de ce groupe" : "Aucun danger local",
});
export const CAMPAIGN_REGIONS = {
  ...RETURN_REGIONS,
  ...FINALE_REGIONS,
  ...CONFRONTATION_REGIONS,
  "canaan-siege": {
    id: "canaan-siege", name: "Canaan assiégée",
    opening: "Les portes que vous avez réparées retiennent maintenant l’assaut. Dans les rues, les familles rassemblent ce qu’elles peuvent porter. Il faut ouvrir une issue.",
    ending: "Les derniers voyageurs franchissent la porte. Au-delà de Rémat, la fuite se poursuit vers les digues de Sarel.",
    main: { id: "evacuation", title: "Ouvrir le passage d’évacuation", kind: "main", condition: { type: "total", amount: 20 }, rewards: [],
      dangers: { entry: "toits" }, threatLabel: "Entrée : −1 PV par entrant ; les toits suppriment ce coût" },
    antagonist: { id: "aram-siege", title: "Aram, maître de l’assaut", kind: "antagonist", globalThreat: true, condition: domain("guerre", 9),
      rewards: [supply(2), fact("aram-neutralise")], rewardLabel: "+2 vivres · assaut désorganisé",
      threatLabel: "Tant qu’actif : 1 blessure au plus robuste du principal après chaque tour sans départ" },
    encounters: [
      { ...site("rooftops", "Le passage des toits", domain("travail", 5), [{ type: "preparation", tag: "toits" }, fact("toits-ouverts")], "Supprime les blessures d’entrée du principal", true), tags: ["ouvrage"] },
      site("warm-oven", "Le four encore chaud", domain("travail", 4), [supply(4), fact("pain-emporte")], "+4 vivres"),
      { ...site("wheelwright", "L’atelier du charron", domain("science", 5), [equip("travail", 1), fact("outils-emportes")], "Équipement Travail +1", true), tags: ["ouvrage"] },
      { ...site("canal-stores", "Les magasins du canal", { type: "all", rules: [domain("travail", 9), domain("science", 5)] }, [supply(6), equip("guerre", 2), fact("magasins-evacues")], "+6 vivres · équipement Guerre +2", true), exceptional: true },
    ],
  },
  "sarel-flight": {
    id: "sarel-flight", name: "Les digues de Sarel",
    opening: "Les passeurs ont commencé les traversées. Entre les maisons sur pilotis, les barques reviennent chercher ceux qui attendent encore. Sévra remonte les digues.",
    ending: "Les barques ont rejoint l’autre rive. Les passeurs font circuler les premières nouvelles. La caravane prend la route de Tazir, où des habitants préparent déjà un accueil.",
    main: { id: "marsh-exit", title: "Faire sortir les derniers groupes", kind: "main", condition: { type: "total", amount: 23 }, rewards: [],
      dangers: { wave: { period: 2, target: "robust", mainOnly: true, mainProtection: "reperes" } }, threatLabel: "Tous les deux tours : 1 blessure sur le principal ; les repères le protègent" },
    antagonist: { id: "sevra-pursuit", title: "Sévra, à la tête des poursuivants", kind: "antagonist", globalThreat: true, condition: { type: "all", rules: [domain("guerre", 7), domain("science", 4)] },
      rewards: [supply(3), fact("sevra-neutralisee")], rewardLabel: "+3 vivres · fin du réseau de poursuite",
      threatLabel: "Tant qu’active : 1 blessure au plus robuste du principal après chaque tour sans départ" },
    encounters: [
      { ...site("depth-stakes", "Les pieux de repérage", domain("science", 5), [{ type: "preparation", tag: "reperes" }], "Protège le principal des vagues"), threat: { type: "increase-threshold", from: 2, cap: 2 }, threatLabel: "Après deux tours occupés : seuil +1, au plus +2" },
      site("stilt-house", "La maison sur pilotis", domain("science", 4), [{ type: "heal-offer", remaining: 4, allocations: {}, participantsOnly: true }], "4 soins aux participants, maximum 2 chacun"),
      site("raised-nets", "Les filets relevés", domain("travail", 4), [supply(4)], "+4 vivres", true),
      { ...site("great-ferry", "Le grand bac", { type: "all", rules: [domain("travail", 10), domain("science", 5)] }, [supply(5), equip("science", 2), fact("bac-repare")], "+5 vivres · équipement Science +2", true), exceptional: true, tags: ["ouvrage"] },
    ],
  },
  "tazir-refuge": {
    id: "tazir-refuge", name: "Le refuge de Tazir",
    opening: "L’eau est comptée et partagée selon des accords connus. Des habitants cachent déjà les noms des familles aux hommes du Prévôt. Il faut un refuge qui puisse accueillir ceux qui arrivent encore.",
    ending: "L’eau circule, les pansements sèchent dans la cour. Des familles peuvent rester à l’abri tandis que des guides présentent cinq destinations pour préparer le retour vers Canaan.",
    main: { id: "refuge-water", title: "Organiser l’eau et l’abri", kind: "main", condition: { type: "total", amount: 24 }, rewards: [],
      flavorText: "Des habitants entretiennent les canaux et falsifient déjà les listes du Prévôt. L’accueil doit tenir après le départ de la caravane : une eau partagée, des abris et des personnes pour les entretenir.",
      dangers: { growth: { amount: 1, cap: 4, protection: "canal", protectedCap: 1 } }, threatLabel: "Chaque tour sans départ : seuil +1, au plus +4 ; le canal limite les prochaines hausses à +1 au total sans effacer les hausses acquises" },
    antagonist: { id: "tazir-provost", title: "Le Prévôt des puits", kind: "antagonist", globalThreat: true,
      condition: { type: "all", rules: [domain("science", 7), domain("guerre", 4)] }, rewards: [supply(2), fact("prevot-neutralise")], rewardLabel: "+2 vivres · fin de la remise des noms",
      threatLabel: "Tant qu’actif : 1 blessure au plus robuste du principal après chaque tour sans départ" },
    encounters: [
      { ...site("silted-canal", "Le canal envasé", domain("travail", 5), [{ type: "preparation", tag: "canal" }, fact("canal-degage")], "Limite les prochaines hausses du principal"), tags: ["ouvrage"], threat: { type: "increase-threshold", from: 2, cap: 2 }, threatLabel: "Après deux tours occupés : seuil local +1, au plus +2" },
      site("wash-court", "La cour des lessives", domain("science", 4), [{ type: "heal-offer", remaining: 4, allocations: {}, participantsOnly: true }], "4 soins aux participants, maximum 2 chacun"),
      site("garden-baskets", "Les paniers du jardin", domain("travail", 4), [supply(4)], "+4 vivres partagés avec les habitants"),
      { ...site("waterskin-workshop", "L’atelier des outres", { type: "all", rules: [domain("travail", 9), domain("science", 5), { type: "members", min: 2 }] }, [supply(6), fact("outres-reparees")], "+6 vivres transportables", true), exceptional: true, tags: ["ouvrage"] },
    ],
  },
};

// Limited experimental roster: personal effects remain data, independent of heroes.
export const CAMPAIGN_PROMOTIONS = {
  m1: { name: "Tenir la porte", kind: "shield" },
  m2: { name: "Veiller sur le passage", kind: "heal" },
  m3: { name: "Butin de route", kind: "supplies" },
  m4: { name: "Rassembler les porteurs", kind: "supplies" },
  m5: { name: "Conserver les remèdes", kind: "heal" },
  m6: { name: "Prévoir l’épreuve", kind: "shield" },
  m7: { name: "Trouver une réserve", kind: "supplies" },
  m8: { name: "Revenir à couvert", kind: "shield" },
  m9: { name: "Réparer le harnais", kind: "shield" },
  m10: { name: "Abriter les siens", kind: "heal" },
  m11: { name: "Charger les provisions", kind: "supplies" },
  m12: { name: "Préparer les soins", kind: "heal" },
  "ruins-mason": { name: "Étai de secours", kind: "shield" },
  "marsh-builder": { name: "Repos des porteurs", kind: "heal" },
};
export const campaignContent = { cards: saltRegion.cards, region: CAMPAIGN_REGIONS[CAMPAIGN_CHAPTERS[0]] };
