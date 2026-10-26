import { requireRule } from "./errors.js";
import { moveCard } from "./zones.js";
import { powerCost, cantorKey } from "./modifiers.js";
export function assignMember(ctx, card, objective) {
  moveCard(ctx.state, card.id, { objectiveId: objective.id });
  ctx.emit("assigned", { cardId: card.id, objectiveId: objective.id });
}
export const commands = {
  ASSIGN(ctx, c) {
    const card = ctx.state.zones.hand.find((card) => card.id === c.cardId);
    const objective = ctx.state.objectives.find(
      (o) => o.id === c.objectiveId && o.status === "active",
    );
    requireRule(
      card?.type === "minion" && card.hp > 0 && objective,
      "Affectation impossible.",
    );
    if (objective.approaches && !objective.approachId) {
      ctx.prepend([{ type: "approach-offer", cardId: card.id, objectiveId: objective.id }]);
      return;
    }
    assignMember(ctx, card, objective);
  },
  PLAY_POWER(ctx, c) {
    const card = ctx.state.zones.hand.find((card) => card.id === c.cardId);
    requireRule(card?.type === "power", "Pouvoir absent.");
    const cost = powerCost(ctx.state, card, c.objectiveId);
    requireRule(
      ctx.state.resources.command >= cost,
      "Commandement insuffisant.",
    );
    ctx.state.resources.command -= cost;
    if (cost < card.commandCost) ctx.state.triggerUses[cantorKey(ctx.state)] = 1;
    ctx.emit("power-played", { cardId: card.id, objectiveId: c.objectiveId, cost });
    ctx.prepend([
      ...card.effects.map((e) => ({
        ...e,
        objectiveId: c.objectiveId ?? e.objectiveId,
      })),
      { type: "power-finished", cardId: card.id },
    ]);
  },
  END_TURN(ctx, c) {
    ctx.state.phase = "resolving";
    ctx.emit("turn-committed");
    ctx.prepend([
      { type: "prepare-objectives" },
      { type: "resolve-objectives", objectiveOrder: c.objectiveOrder },
    ]);
  },
  CHOOSE_DECISION(ctx, c) {
    const decision = ctx.state.decision;
    requireRule(decision && decision.id === c.decisionId, "Décision périmée.");
    const option = decision.options.find((o) => o.id === c.optionId);
    requireRule(option, "Option inconnue.");
    ctx.state.phase = decision.resumePhase;
    ctx.state.decision = null;
    ctx.prepend(option.effects);
    ctx.emit("decision-chosen", {
      decisionId: c.decisionId,
      optionId: c.optionId,
    });
  },
};
export const commandEffects = {
  "power-finished"(ctx, e) {
    const card = ctx.state.zones.hand.find((c) => c.id === e.cardId);
    requireRule(card, "Pouvoir déplacé avant sa fin.");
    const zone = card.exhaustOnUse ? "exhausted" : "discard";
    moveCard(ctx.state, card.id, { zone });
    if (zone === "exhausted") card.status = "exhausted";
    ctx.emit(zone, { cardId: card.id });
  },
};
