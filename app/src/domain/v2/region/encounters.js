export const encounterConditions = {
  hold: (_s, o, c) => (o.holdCount ?? 0) >= c.turns,
  paid: (_s, o) => Boolean(o.paid),
};
export const encounterEffects = {
  "update-objectives"(ctx) {
    advanceObjectiveCounters(ctx.state, (o) => ctx.evaluate(o));
  },
  "occupied-damage"(ctx, e) {
    const o = ctx.state.objectives.find((o) => o.id === e.objectiveId);
    if ((o?.occupiedTurns ?? 0) >= e.from)
      ctx.prepend([{ type: "damage", amount: e.amount, objectiveId: o.id }]);
  },
  "hold-damage"(ctx, e) {
    const o = ctx.state.objectives.find((o) => o.id === e.objectiveId);
    if (o?.holdCount === 1)
      ctx.prepend([{ type: "damage", amount: e.amount, objectiveId: o.id }]);
  },
  "increase-threshold"(ctx, e) {
    const o = ctx.state.objectives.find((o) => o.id === e.objectiveId);
    if (
      (o?.occupiedTurns ?? 0) < e.from ||
      (o.thresholdIncreases ?? 0) >= e.cap
    )
      return;
    const condition =
      o.condition.type === "all"
        ? o.condition.rules.find((r) => r.type === "domain")
        : o.condition;
    if (condition.type !== "domain") return;
    condition.amount++;
    o.thresholdIncreases = (o.thresholdIncreases ?? 0) + 1;
    ctx.emit("threshold-increased", {
      objectiveId: o.id,
      amount: condition.amount,
    });
  },
};

export function advanceObjectiveCounters(state, evaluate) {
  for (const o of state.objectives) {
    if (o.status !== "active" || o.bornTurn >= state.turn) continue;
    if (o.attached.length) o.occupiedTurns = (o.occupiedTurns ?? 0) + 1;
    if (o.condition.type === "hold")
      o.holdCount = evaluate({ ...o, condition: o.condition.rule })
        ? (o.holdCount ?? 0) + 1
        : 0;
  }
}
export function readyObjectives(state, evaluate) {
  const copy = structuredClone(state);
  advanceObjectiveCounters(copy, (o) => evaluate(copy, o));
  return copy.objectives
    .filter(
      (o) => o.kind !== "main" && o.status === "active" && evaluate(copy, o),
    )
    .map((o) => ({ id: o.id, title: o.title }));
}
