import { requireRule } from "./errors.js";
export const RESERVE_ZONES = Object.freeze([
  "deck",
  "discard",
  "exhausted",
  "hand",
]);
export function locations(state, { includeBurned = false } = {}) {
  const zones = RESERVE_ZONES.map((zone) => ({
    zone,
    cards: state.zones[zone],
  }));
  zones.push(
    ...state.objectives.map((o) => ({
      zone: "objective",
      objectiveId: o.id,
      cards: o.attached,
    })),
  );
  if (includeBurned) zones.push({ zone: "burned", cards: state.zones.burned });
  return zones;
}
export function findCard(state, id) {
  for (const location of locations(state)) {
    const index = location.cards.findIndex((c) => c.id === id);
    if (index >= 0) return { ...location, index, card: location.cards[index] };
  }
  return null;
}
export function moveCard(state, id, destination) {
  const found = findCard(state, id);
  requireRule(found, "Carte absente ou brûlée.");
  const target = destination.objectiveId
    ? state.objectives.find((o) => o.id === destination.objectiveId)?.attached
    : state.zones[destination.zone];
  requireRule(target, "Destination inconnue.");
  found.cards.splice(found.index, 1);
  target.push(found.card);
  return found;
}
export function allMembers(state) {
  return locations(state)
    .flatMap((l) => l.cards)
    .filter((c) => c.type === "minion");
}
export function assertUniqueCards(state) {
  const cards = locations(state, { includeBurned: true }).flatMap(
    (l) => l.cards,
  );
  const ids = cards.map((c) => c.id);
  requireRule(
    new Set(ids).size === ids.length,
    "Une carte existe dans plusieurs zones.",
  );
  requireRule(
    ids.length === state.cardCount,
    "Le nombre de cartes a changé sans commande de création.",
  );
}
