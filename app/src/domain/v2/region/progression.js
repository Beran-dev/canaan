/** Prove only a narrow, monotonic deadlock; uncertainty must never cause defeat. */
export function checkRegionBlockage(ctx) {
  const s = ctx.state;
  if (s.phase !== "playing" || s.pendingEffects.length) return;
  const knownCondition = (c) =>
    ["domain", "total", "members", "hp", "preparations", "paid"].includes(
      c.type,
    ) ||
    (["all", "any"].includes(c.type) && c.rules.every(knownCondition)) ||
    (c.type === "hold" && knownCondition(c.rule));
  if (s.objectives.some((o) => !knownCondition(o.condition))) return;
  if (
    [...s.objectives.flatMap((o) => o.attached)].some(
      (c) =>
        c.talent &&
        !["guardian", "artisan", "archivist", "forager", "pathfinder"].includes(c.talent),
    )
  )
    return;
  const available = [...s.zones.hand, ...s.zones.deck, ...s.zones.discard];
  if (available.some((c) => c.type === "minion" && c.hp > 0)) return;
  const powers = available.filter((c) => c.type === "power");
  if (
    powers.some((c) =>
      c.effects.some(
        (e) =>
          ![
            "boost",
            "draw",
            "recall",
            "heal-objective",
            "shield-objective",
          ].includes(e.type),
      ),
    )
  )
    return;
  const potential = (o) => {
    const copy = structuredClone(o);
    copy.paid = true;
    for (const card of copy.attached) {
      card.hp = card.maxHp;
      for (const power of powers)
        for (const effect of power.effects ?? [])
          if (effect.type === "boost")
            card.domains[effect.domain] =
              (card.domains[effect.domain] ?? 0) + effect.amount;
    }
    if (copy.condition.type === "hold") {
      if (!ctx.evaluate({ ...copy, condition: copy.condition.rule }))
        return false;
      copy.holdCount = copy.condition.turns;
    }
    return ctx.evaluate(copy);
  };
  if (s.objectives.filter((o) => o.status === "active").some(potential)) return;
  ctx.prepend([{ type: "defeat", reason: "blocked" }]);
}
