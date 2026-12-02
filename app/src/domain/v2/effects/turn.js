import { requireRule } from "../errors.js";
import { expireScope } from "../modifiers.js";
import { moveCard, allMembers } from "../zones.js";
export const turnEffects = {
  "prepare-objectives"(ctx) {
    ctx.emit("objectives-preparing");
  },
  "resolve-objectives"(ctx, e) {
    const ready = ctx.state.objectives.filter(
      (o) => o.kind !== "main" && o.status === "active" && ctx.evaluate(o),
    );
    const order = e.objectiveOrder ?? ready.map((o) => o.id);
    requireRule(
      order.length === ready.length &&
        new Set(order).size === ready.length &&
        order.every((id) => ready.some((o) => o.id === id)),
      "Ordre de résolution invalide.",
    );
    ctx.state.nextCommandBonus = ready.length >= 2 ? 1 : 0;
    ctx.prepend([
      ...order.map((objectiveId) => ({ type: "complete", objectiveId })),
      { type: "finish-objectives" },
    ]);
  },
  preparation(ctx, e) {
    if (!ctx.state.region.preparations.includes(e.tag))
      ctx.state.region.preparations.push(e.tag);
    ctx.emit("preparation", { tag: e.tag, objectiveId: e.objectiveId });
  },
  complete(ctx, e) {
    const o = ctx.state.objectives.find((o) => o.id === e.objectiveId);
    if (!o || o.status !== "active") return;
    if (o.successDamage && !o.successCostPaid) {
      o.successCostPaid = true;
      ctx.prepend([{ type: "success-damage", objectiveId: o.id, remaining: o.successDamage }, e]);
      return;
    }
    o.status = "completed";
    const participants = o.attached.map((c) => c.id);
    ctx.emit("objective-completed", {
      objectiveId: o.id,
      cardIds: o.attached.map((c) => c.id),
    });
    for (const card of [...o.attached]) {
      moveCard(ctx.state, card.id, { zone: "discard" });
      ctx.emit("discard", { cardId: card.id, objectiveId: o.id });
    }
    ctx.prepend([
      ...o.rewards.map((r) => ({
        ...r,
        objectiveId: r.objectiveId ?? o.id,
        ...(["equip-offer", "heal-offer"].includes(r.type) ? { eligibleCardIds: participants } : {}),
      })),
      { type: "replace", objectiveId: o.id },
    ]);
  },
  replace(ctx, e) {
    const index = ctx.state.objectives.findIndex((o) => o.id === e.objectiveId);
    if (index < 0) return;
    const next = ctx.state.region.remaining.shift();
    if (next)
      ctx.state.objectives[index] = {
        ...next,
        attached: [],
        status: "active",
        bornTurn: ctx.state.turn,
      };
    // A completed empty slot remains stable when the finite reserve is exhausted.
    ctx.emit("objective-replaced", {
      previousId: e.objectiveId,
      objectiveId: next?.id ?? null,
    });
  },
  "finish-objectives"(ctx) {
    const s = ctx.state,
      main = s.objectives.find((o) => o.kind === "main");
    if (main && ctx.evaluate(main)) {
      main.status = "completed";
      s.phase = "region-complete";
      s.nextCommandBonus = 0;
      s.pendingEffects = [];
      ctx.emit("region-completed", { regionId: s.region.id });
      return;
    }
    const threats = s.objectives.filter(
      (o) =>
        o.status === "active" &&
        o.kind !== "main" &&
        o.bornTurn < s.turn &&
        o.attached.length &&
        !ctx.evaluate(o) &&
        o.threat,
    );
    ctx.prepend([
      ...(s.region.pressure ? [{ type: "adversity-step" }] : []),
      ...threats.map((o) => ({ type: "local-threat", objectiveId: o.id, effects: [{ ...o.threat, objectiveId: o.id }] })),
      ...(main?.threat ? [{ ...main.threat, sourceObjectiveId: main.id }] : []),
      { type: "upkeep" },
      { type: "check-exhaustion" },
      { type: "start-turn" },
    ]);
  },
  "local-threat"(ctx, e) {
    const o = ctx.state.objectives.find((o) => o.id === e.objectiveId && o.status === "active");
    if (!o) return;
    const effect = e.effects[0];
    if (effect.type === "site-danger" && (o.occupiedTurns ?? 0) < effect.from) return;
    if (effect.type === "occupied-damage" && (o.occupiedTurns ?? 0) < effect.from) return;
    if (effect.type === "hold-damage" && o.holdCount !== 1) return;
    if (effect.type === "increase-threshold" && ((o.occupiedTurns ?? 0) < effect.from || (o.thresholdIncreases ?? 0) >= effect.cap)) return;
    if (o.divertedTurn === ctx.state.turn || o.ward) {
      if (o.divertedTurn !== ctx.state.turn) o.ward = false;
      ctx.emit("local-threat-averted", { objectiveId: o.id });
      return;
    }
    ctx.prepend(e.effects);
  },
  "deliver-recoveries"(ctx) {
    const ids = ctx.state.pendingRecoveries ?? [];
    ctx.state.pendingRecoveries = [];
    for (const id of ids) {
      const card = ctx.state.zones.discard.find(
        (c) => c.id === id && c.type === "minion" && c.hp > 0,
      );
      if (!card) continue;
      moveCard(ctx.state, id, { zone: "hand" });
      ctx.emit("recall", { cardId: id });
    }
  },
  "check-exhaustion"(ctx) {
    if (
      !allMembers(ctx.state).some((c) => c.hp > 0 && c.status !== "exhausted")
    )
      ctx.prepend([{ type: "defeat", reason: "exhausted" }]);
    // More complex reachability is intentionally unknown, never a guessed game over.
  },
  "start-turn"(ctx) {
    const s = ctx.state;
    expireScope(s, "turn");
    s.turn++;
    s.phase = "playing";
    s.resources.command = Math.min(
      s.config.commandCap,
      s.config.commandPerTurn + s.nextCommandBonus,
    );
    s.nextCommandBonus = 0;
    for (const card of [...s.zones.hand]) {
      moveCard(s, card.id, { zone: "discard" });
      ctx.emit("discard", { cardId: card.id });
    }
    ctx.emit("turn-started", { turn: s.turn });
    ctx.prepend([
      {
        type: "draw",
        count: s.config.handSize,
      },
      { type: "deliver-recoveries" },
    ]);
  },
};
