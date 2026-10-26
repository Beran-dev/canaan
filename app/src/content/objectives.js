export const LEVELS = [
  {
    name: "Plaine de sel",
    main: "Franchir les salines",
    description: "Au-delà des falaises blanches, une route se dessine.",
  },
  {
    name: "Gorges de cuivre",
    main: "Ouvrir les gorges",
    description: "La caravane s’engage entre les parois de cuivre.",
  },
  {
    name: "Vallée des sources",
    main: "Atteindre les sources",
    description: "L’eau et les terres fertiles sont enfin à portée.",
  },
];
export const SECONDARIES = [
  {
    title: "Défendre le passage",
    mode: "sum-domain",
    domain: "guerre",
    threshold: 7,
    effect: { type: "wound-random", amount: 1 },
  },
  {
    title: "Déchiffrer les stèles",
    mode: "sum-domain",
    domain: "science",
    threshold: 7,
    effect: { type: "main-threshold", amount: 1 },
  },
  {
    title: "Bâtir le pont",
    mode: "sum-domain",
    domain: "travail",
    threshold: 7,
    effect: null,
  },
  {
    title: "Protéger le camp",
    mode: "sum-hp",
    threshold: 12,
    effect: { type: "wound-random", amount: 1 },
  },
  {
    title: "Tracer la route",
    mode: "sum-total",
    threshold: 12,
    effect: { type: "main-threshold", amount: 2 },
  },
  {
    title: "Rassembler la tribu",
    mode: "count-minions",
    threshold: 4,
    effect: null,
  },
];
export function mainObjective(level) {
  const baseThreshold = 18 + (level - 1) * 2;
  return {
    id: "main",
    type: "main",
    title: LEVELS[level - 1].main,
    baseThreshold,
    condition: { mode: "sum-total", threshold: baseThreshold },
    requiredSecondaryCount: level === 3 ? 3 : 2,
    attached: [],
    status: "active",
  };
}
export function secondaryObjective(level, slot, generation = slot) {
  const def = structuredClone(SECONDARIES[generation % SECONDARIES.length]);
  return {
    id: "sec" + slot,
    type: "secondary",
    title: def.title,
    art: generation % SECONDARIES.length,
    condition: {
      mode: def.mode,
      domain: def.domain,
      threshold: def.threshold + level - 1,
    },
    effect: def.effect,
    attached: [],
    status: "active",
  };
}
