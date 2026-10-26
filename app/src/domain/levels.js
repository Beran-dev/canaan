import {
  mainObjective,
  secondaryObjective,
  LEVELS,
} from "../content/objectives.js";
import { draw, allCards, discardAttached } from "./deck.js";
import { emit } from "./events.js";
import { progress } from "./objectives.js";
export function enterLevel(state, level, events) {
  const changes = [];
  for (const card of allCards(state))
    if (card.type === "minion") {
      if (
        Object.keys(card.domains).some(
          (d) => card.domains[d] !== card.baseDomains[d],
        )
      )
        changes.push({
          cardId: card.id,
          before: { ...card.domains },
          after: { ...card.baseDomains },
        });
      card.domains = { ...card.baseDomains };
    }
  if (changes.length)
    emit(
      state,
      events,
      "reset-bonuses",
      "Les renforts du niveau précédent prennent fin.",
      { changes },
    );
  state.level = level;
  state.turn = 1;
  state.completedSecondaryCount = 0;
  state.secondaryGeneration = 4;
  state.objectives = [
    mainObjective(level),
    ...Array.from({ length: 4 }, (_, i) => secondaryObjective(level, i)),
  ];
  state.pendingTurn = null;
  state.rewards = [];
  emit(
    state,
    events,
    "level",
    "Étape " + level + " : " + LEVELS[level - 1].name + ".",
    { level },
  );
  draw(state, Math.max(0, 5 - state.hand.length), events);
}
export function advanceLevel(state, events) {
  state.objectives[0].resolvedValue = progress(state.objectives[0]);
  state.objectives[0].status = "completed";
  emit(state, events, "main", "La route est ouverte.", { objectiveId: "main" });
  for (const o of state.objectives) discardAttached(state, o, events);
  const recovered = state.exhausted.map((c) => ({
    cardId: c.id,
    name: c.name,
    type: c.type,
    portrait: c.portrait,
    beforeHp: c.hp,
    afterHp: c.type === "minion" ? c.maxHp : undefined,
  }));
  for (const card of state.exhausted) {
    if (card.type === "minion") card.hp = card.maxHp;
    card.status = card.type === "power" ? "ready" : "active";
    state.discard.push(card);
  }
  state.exhausted = [];
  if (recovered.length)
    emit(state, events, "recover", "Les cartes épuisées sont récupérées.", {
      changes: recovered,
      cardIds: recovered.map((c) => c.cardId),
      fromZone: "exhausted",
      toZone: "discard",
    });
  if (state.level === 3) {
    state.phase = "won";
    state.pendingTurn = null;
    emit(state, events, "victory", "La vallée des sources vous accueille.");
    return;
  }
  state.phase = "between-levels";
  enterLevel(state, state.level + 1, events);
}
