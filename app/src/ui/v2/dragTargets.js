/** Shared by click and drag affordances; the engine still validates the command. */
import { powerCost } from "../../domain/v2/modifiers.js";
import { canUseTactic } from "../../domain/v2/region/diversity.js";
export function canTargetObjective(state, card, objective) {
  if (state.phase !== "playing" || !card || objective.status !== "active")
    return false;
  if (card.type === "minion") return card.hp > 0;
  if (card.type === "power" && state.resources.command >= powerCost(state, card, objective.id) && canUseTactic(state, card, objective)) return true;
  return (
    card.type === "power" &&
    ["boost", "heal-objective", "shield-objective"].includes(
      card.effects[0]?.type,
    ) &&
    state.resources.command >= powerCost(state, card, objective.id) &&
    objective.attached.length > 0 &&
    (card.effects[0].type !== "heal-objective" ||
      objective.attached.some((c) => c.hp < c.maxHp))
  );
}
export function isGlobalPower(card) {
  return (
    card?.type === "power" && ["draw", "recall", "order-deck"].includes(card.effects[0]?.type)
  );
}
export function canPlayGlobalPower(state, card) {
  return (
    state.phase === "playing" &&
    isGlobalPower(card) &&
    state.resources.command >= card.commandCost &&
    (card.effects[0].type !== "order-deck" || state.zones.deck.length > 0) &&
    (card.effects[0].type !== "recall" ||
      state.zones.discard.some((c) => c.type === "minion" && c.hp > 0))
  );
}
