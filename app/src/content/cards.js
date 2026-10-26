export const DOMAINS = Object.freeze(["guerre", "science", "travail"]);
const minion = (id, name, values, hp, portrait) => ({
  id,
  name,
  type: "minion",
  domains: Object.fromEntries(DOMAINS.map((d, i) => [d, values[i]])),
  hp,
  portrait,
});
export const CARD_DEFINITIONS = [
  minion("m1", "Gardienne de la caravane", [3, 0, 0], 2, 0),
  minion("m2", "Gardien du passage", [2, 0, 1], 4, 0),
  minion("m3", "Champion de la route", [4, 0, 0], 3, 0),
  minion("m4", "Héraut de la marche", [2, 1, 0], 2, 3),
  minion("m5", "Archiviste du camp", [0, 3, 0], 2, 4),
  minion("m6", "Veilleur des étoiles", [0, 4, 0], 2, 1),
  minion("m7", "Arpenteur des salines", [0, 3, 1], 3, 1),
  minion("m8", "Éclaireuse des lueurs", [1, 2, 0], 2, 3),
  minion("m9", "Artisan du pont", [0, 0, 3], 3, 5),
  minion("m10", "Bâtisseur de cité", [0, 0, 4], 4, 2),
  minion("m11", "Collecteur de pierres", [1, 0, 3], 2, 5),
  minion("m12", "Scribe de la caravane", [0, 2, 2], 2, 4),
  {
    id: "p1",
    name: "Appel de la caravane",
    type: "power",
    effect: { action: "draw", count: 2 },
    exhaustOnUse: false,
  },
  {
    id: "p2",
    name: "Consigne des armes",
    type: "power",
    effect: { action: "boost-domain", domain: "guerre", value: 2 },
    exhaustOnUse: true,
  },
  {
    id: "p3",
    name: "Lecture des signes",
    type: "power",
    effect: { action: "boost-domain", domain: "science", value: 2 },
    exhaustOnUse: true,
  },
  {
    id: "p4",
    name: "Rituel de la pierre",
    type: "power",
    effect: { action: "boost-domain", domain: "travail", value: 2 },
    exhaustOnUse: true,
  },
  {
    id: "p5",
    name: "Renvoi au camp",
    type: "power",
    effect: { action: "return-to-hand", count: 1 },
    exhaustOnUse: false,
  },
];
export function createDeck() {
  return CARD_DEFINITIONS.map((def) =>
    def.type === "minion"
      ? {
          ...structuredClone(def),
          baseDomains: { ...def.domains },
          maxHp: def.hp,
          status: "active",
        }
      : { ...structuredClone(def), status: "ready" },
  );
}
