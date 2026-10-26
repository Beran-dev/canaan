import { shuffle } from "./random.js";
import { emit } from "./events.js";
export function draw(state, count, events) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (!state.deck.length) {
      if (!state.discard.length) break;
      const cardIds = state.discard.map((c) => c.id);
      state.deck = state.discard.splice(0);
      shuffle(state, state.deck);
      emit(state, events, "shuffle", "La défausse rejoint la pioche.", {
        cardIds,
        fromZone: "discard",
        toZone: "deck",
      });
    }
    const card = state.deck.shift();
    state.hand.push(card);
    drawn++;
    emit(state, events, "draw", card.name + " rejoint la main.", {
      cardId: card.id,
      count: 1,
      fromZone: "deck",
      toZone: "hand",
    });
  }
  return drawn;
}
export function allCards(state) {
  return [
    ...state.hand,
    ...state.deck,
    ...state.discard,
    ...state.exhausted,
    ...state.objectives.flatMap((o) => o.attached),
  ];
}
export function discardAttached(state, objective, events) {
  if (!objective.attached.length) return;
  const cardIds = objective.attached.map((c) => c.id);
  state.discard.push(...objective.attached);
  objective.attached = [];
  emit(
    state,
    events,
    "discard",
    cardIds.length +
      " membre" +
      (cardIds.length > 1 ? "s" : "") +
      " rejoint la défausse.",
    {
      objectiveId: objective.id,
      cardIds,
      fromZone: objective.id,
      toZone: "discard",
    },
  );
}
