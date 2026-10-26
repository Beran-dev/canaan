import { draw } from "./deck.js";
import { emit } from "./events.js";
export function powerUnavailableReason(state, card) {
  if (card?.type !== "power") return "Choisissez un pouvoir.";
  if (
    card.effect.action === "boost-domain" &&
    !state.objectives.some((o) => o.attached.length)
  )
    return "Affectez un minion avant de le renforcer.";
  if (
    card.effect.action === "return-to-hand" &&
    !state.discard.some((c) => c.type === "minion")
  )
    return "Aucun minion dans la défausse.";
  return null;
}
export function playPower(state, id, events) {
  const index = state.hand.findIndex((c) => c.id === id),
    card = state.hand[index];
  if (!card) throw new Error("Cette carte n’est pas dans votre main.");
  const reason = powerUnavailableReason(state, card);
  if (reason) throw new Error(reason);
  const effect = card.effect;
  if (!["draw", "boost-domain", "return-to-hand"].includes(effect.action))
    throw new Error("Pouvoir inconnu.");
  emit(state, events, "power", card.name + " est joué.", {
    cardId: id,
    domain: effect.domain,
  });
  // Draw/recall keep their established discard-before-effect semantics (including reshuffle).
  if (!card.exhaustOnUse) {
    state.hand.splice(index, 1);
    state.discard.push(card);
    emit(state, events, "discard", card.name + " rejoint la défausse.", {
      cardId: id,
      cardIds: [id],
      fromZone: "hand",
      toZone: "discard",
    });
  }
  if (effect.action === "draw") draw(state, effect.count, events);
  else if (effect.action === "boost-domain") {
    for (const o of state.objectives) {
      if (!o.attached.length) continue;
      const changes = o.attached.map((c) => {
        const before = c.domains[effect.domain];
        c.domains[effect.domain] += effect.value;
        return {
          cardId: c.id,
          name: c.name,
          portrait: c.portrait,
          before,
          after: c.domains[effect.domain],
        };
      });
      emit(
        state,
        events,
        "boost",
        "+" + effect.value + " " + effect.domain + " sur " + o.title + ".",
        {
          cardId: id,
          objectiveId: o.id,
          domain: effect.domain,
          amount: effect.value,
          changes,
        },
      );
    }
  } else {
    const targets = state.discard
      .filter((c) => c.type === "minion")
      .slice(0, effect.count);
    for (const c of targets) {
      state.discard.splice(state.discard.indexOf(c), 1);
      state.hand.push(c);
      emit(state, events, "recall", c.name + " revient en main.", {
        cardId: c.id,
        fromZone: "discard",
        toZone: "hand",
        hp: c.hp,
      });
    }
  }
  if (card.exhaustOnUse) {
    state.hand.splice(
      state.hand.findIndex((c) => c.id === id),
      1,
    );
    card.status = "exhausted";
    state.exhausted.push(card);
    emit(
      state,
      events,
      "exhausted",
      card.name + " : épuisé jusqu’au prochain niveau.",
      { cardId: id, fromZone: "hand", toZone: "exhausted" },
    );
  }
}
