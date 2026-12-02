/** Influence is one requirement of a combined principal, never its domain minimums. */
export function influenceRule(condition) {
  if (condition.type === "total") return condition;
  if (condition.type === "all") return condition.rules.map(influenceRule).find(Boolean);
  return null;
}
export function adjustInfluence(condition, amount) {
  const rule = influenceRule(condition);
  if (!rule) throw new Error("Le principal doit comporter une condition d’influence.");
  rule.amount = Math.max(0, rule.amount + amount);
  return rule.amount;
}
