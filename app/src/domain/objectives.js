export const totalInfluence = (card) =>
  Object.values(card.domains ?? {}).reduce((a, b) => a + b, 0);
export function progress(objective, extra = []) {
  const cards = [...objective.attached, ...extra];
  switch (objective.condition.mode) {
    case "sum-domain":
      return cards.reduce(
        (s, c) => s + (c.domains?.[objective.condition.domain] ?? 0),
        0,
      );
    case "sum-total":
      return cards.reduce((s, c) => s + totalInfluence(c), 0);
    case "sum-hp":
      return cards.reduce((s, c) => s + (c.hp ?? 0), 0);
    case "count-minions":
      return cards.filter((c) => c.type === "minion").length;
    default:
      throw new Error("Condition inconnue : " + objective.condition.mode);
  }
}
export const complete = (objective) =>
  progress(objective) >= objective.condition.threshold;
export function pressure(state, ids) {
  const main = state.objectives[0];
  const amount = state.objectives
    .filter(
      (o) =>
        ids.includes(o.id) &&
        o.attached.length &&
        !complete(o) &&
        o.effect?.type === "main-threshold",
    )
    .reduce((s, o) => s + o.effect.amount, 0);
  main.condition.threshold = main.baseThreshold + amount;
}
