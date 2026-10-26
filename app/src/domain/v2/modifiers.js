export function scopeKey(state, scope) {
  if (scope === "turn") return `turn:${state.region.index}:${state.turn}`;
  if (scope === "region") return `region:${state.region.index}`;
  if (scope === "run") return "run";
  throw new Error(`Unknown duration: ${scope}`);
}
export function domainValue(state, card, domain, objective) {
  return (
    (card.domains[domain] ?? 0) +
    state.modifiers
      .filter(
        (m) =>
          m.cardId === card.id &&
          m.domain === domain &&
          (!m.objectiveTag || objective?.tags?.includes(m.objectiveTag)),
      )
      .reduce((sum, m) => sum + m.amount, 0) +
    (card.talent === "foreman" && domain === "travail" && objective &&
      requiredDomains(objective.condition).length >= 2 ? 1 : 0)
  );
}
export function conditionDomains(c) {
  return c.type === "domain" ? [c.domain] : c.rule ? conditionDomains(c.rule) : (c.rules ?? []).flatMap(conditionDomains);
}
function requiredDomains(c) {
  if (c.type === "domain") return [c.domain];
  if (c.rule) return requiredDomains(c.rule);
  const children = (c.rules ?? []).map(requiredDomains);
  if (c.type === "any") return (children[0] ?? []).filter((d) => children.every((ds) => ds.includes(d)));
  return [...new Set(children.flat())];
}
export function objectiveDomainValue(state, objective, domain) {
  return objective.attached.reduce((sum, card) => sum + domainValue(state, card, domain, objective), 0) +
    (objective.pushTurn === state.turn ? objective.push?.[domain] ?? 0 : 0);
}
export const cantorKey = (state) => `region:${state.region.index}:cantor`;
export function powerCost(state, card, objectiveId) {
  if (["draw", "recall", "order-deck"].includes(card.effects?.[0]?.type)) return card.commandCost;
  const o = state.objectives.find((o) => o.id === objectiveId && o.status === "active");
  return Math.max(0, card.commandCost - (o?.attached.some((c) => c.talent === "cantor") && !state.triggerUses[cantorKey(state)] ? 1 : 0));
}
export function minimumPowerCost(state, card) {
  const type = card.effects?.[0]?.type;
  const eligible = state.objectives.filter((o) => o.attached.length &&
    (type !== "diversion" || o.kind !== "main") &&
    (type !== "heal-objective" || o.attached.some((c) => c.hp < c.maxHp)) &&
    (type !== "night-work" || o.condition.type === "hold") &&
    type !== "prepare-site");
  return Math.min(card.commandCost, ...eligible.map((o) => powerCost(state, card, o.id)));
}
export function totalValue(state, card) {
  return ["guerre", "science", "travail"].reduce(
    (sum, domain) => sum + domainValue(state, card, domain),
    0,
  );
}
export function expireScope(state, scope) {
  const removed = state.modifiers.filter((m) => m.duration === scope);
  state.modifiers = state.modifiers.filter((m) => m.duration !== scope);
  for (const key of Object.keys(state.triggerUses))
    if (key.startsWith(scope + ":")) delete state.triggerUses[key];
  return removed;
}
