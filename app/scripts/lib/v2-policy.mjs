import { domainValue, totalValue } from "../../src/domain/v2/modifiers.js";
function subsets(items, max) {
  const out = [[]];
  for (const item of items)
    for (const prior of [...out])
      if (prior.length < max) out.push([...prior, item]);
  return out;
}
export function plan(engine, s, policy) {
  const hand = s.zones.hand.filter((c) => c.type === "minion");
  const powers = s.zones.hand.filter(
    (c) =>
      c.type === "power" &&
      c.effects[0].type === "boost" &&
      c.commandCost <= s.resources.command,
  );
  const boosts = subsets(powers, 2).filter(
    (cs) => cs.reduce((n, c) => n + c.commandCost, 0) <= s.resources.command,
  );
  const ready = engine.getReadyObjectives(s).map((o) => o.id);
  const preparations = new Set(s.region.preparations);
  for (const o of s.objectives.filter((o) => ready.includes(o.id)))
    for (const r of o.rewards)
      if (r.type === "preparation") preparations.add(r.tag);
  let best = null;
  for (const o of s.objectives.filter(
    (o) => o.status === "active" && !ready.includes(o.id),
  )) {
    if (o.kind === "main" && o.condition.type !== "total" && preparations.size < 2) continue;
    if (
      o.condition.type === "hold" &&
      engine.evaluate(s, { ...o, condition: o.condition.rule })
    )
      continue;
    const target =
      o.condition.type === "hold" ? { ...o, condition: o.condition.rule } : o;
    const benefit =
      o.kind === "main"
        ? 100
        : o.rewards.some(
              (r) => r.type === "preparation" && !preparations.has(r.tag),
            )
          ? 20
          : o.rewards.some((r) => r.type === "gain-supplies")
            ? s.resources.supplies <= (policy === "provisions" ? 7 : 3)
              ? 30
              : 6
            : 5;
    for (const cards of subsets(hand, o.kind === "main" ? 4 : 3))
      for (const boost of boosts) {
        if (!cards.length && !boost.length) continue;
        const attached = [...o.attached, ...cards];
        if (!attached.length) continue;
        const copy = {
          ...s,
          region: { ...s.region, preparations: [...preparations] },
          modifiers: [...s.modifiers],
        };
        for (const p of boost)
          for (const c of attached)
            copy.modifiers.push({
              cardId: c.id,
              domain: p.effects[0].domain,
              amount: p.effects[0].amount,
            });
        if (!engine.evaluate(copy, { ...target, attached })) continue;
        const cost =
          1 +
          cards.length +
          cards.reduce((n, c) => n + totalValue(s, c) * 0.05, 0) +
          boost.length * (policy === "economy" ? 3 : 1);
        const score = benefit / cost;
        if (!best || score > best.score)
          best = {
            score,
            commands: [
              ...cards.map((c) => ({
                type: "ASSIGN",
                cardId: c.id,
                objectiveId: o.id,
              })),
              ...boost.map((c) => ({
                type: "PLAY_POWER",
                cardId: c.id,
                objectiveId: o.id,
              })),
            ],
          };
      }
    if (
      o.payment &&
      !o.paid &&
      s.resources.supplies >= o.payment &&
      benefit / (1 + o.payment) > (best?.score ?? 0)
    )
      best = {
        score: benefit / (1 + o.payment),
        commands: [{ type: "PAY_OBJECTIVE", objectiveId: o.id }],
      };
  }
  if (best) return best.commands;
  const draw = s.zones.hand.find(
    (c) =>
      c.type === "power" &&
      c.effects[0].type === "draw" &&
      c.commandCost <= s.resources.command,
  );
  if (
    draw &&
    (s.zones.deck.length || s.zones.discard.length) &&
    hand.length < 6
  )
    return [{ type: "PLAY_POWER", cardId: draw.id }];
  const recall = s.zones.hand.find(
    (c) =>
      c.type === "power" &&
      c.effects[0].type === "recall" &&
      c.commandCost <= s.resources.command,
  );
  if (recall && s.zones.discard.some((c) => c.type === "minion" && c.hp > 0))
    return [{ type: "PLAY_POWER", cardId: recall.id }];

  // Incomplete commitments are necessary to free hand slots for next turn's draw.
  const fitness = (o, c) => {
    if (c.type === "all")
      return c.rules.reduce((n, r) => n + fitness(o, r), 0) / c.rules.length;
    if (c.type === "any") return Math.max(...c.rules.map((r) => fitness(o, r)));
    if (c.type === "hold") return fitness(o, c.rule);
    if (c.type === "members")
      return c.max && o.attached.length > c.max
        ? -10
        : Math.min(1, o.attached.length / c.min);
    if (c.type === "domain")
      return Math.min(
        1,
        o.attached.reduce((n, m) => n + domainValue(s, m, c.domain, o), 0) /
          c.amount,
      );
    if (c.type === "total")
      return Math.min(
        1,
        o.attached.reduce((n, m) => n + totalValue(s, m), 0) / c.amount,
      );
    if (c.type === "hp")
      return Math.min(1, o.attached.reduce((n, m) => n + m.hp, 0) / c.amount);
    return 0;
  };
  let partial = null;
  for (const o of s.objectives.filter(
    (o) => o.status === "active" && !ready.includes(o.id) && (o.kind !== "main" || o.condition.type === "total"),
  )) {
    const before = fitness(o, o.condition);
    if (before >= 1) continue;
    for (const c of hand) {
      const after = fitness(
          { ...o, attached: [...o.attached, c] },
          o.condition,
        ),
        delta = after - before;
      const score = after + delta * 2;
      if (delta > 0 && (!partial || score > partial.score))
        partial = {
          score,
          command: { type: "ASSIGN", cardId: c.id, objectiveId: o.id },
        };
    }
  }
  if (partial) return [partial.command];
  return [{ type: "END_TURN" }];
}
