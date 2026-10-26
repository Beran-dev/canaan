export const DOMAIN_LABELS = {
  guerre: "Guerre",
  science: "Science",
  travail: "Travail",
};
export const DOMAIN_SHORT = { guerre: "GUE", science: "SCI", travail: "TRA" };
export function conditionLabel(o) {
  return o.condition.mode === "sum-domain"
    ? DOMAIN_LABELS[o.condition.domain]
    : o.condition.mode === "sum-hp"
      ? "PV cumulés"
      : o.condition.mode === "count-minions"
        ? "Membres"
        : "Influence totale";
}
export function conditionDomain(o) {
  return o.condition.domain ?? (o.condition.mode === "sum-hp" ? "hp" : "route");
}
export function pressureLabel(o) {
  return !o.effect
    ? "Aucune pression"
    : o.effect.type === "wound-random"
      ? o.effect.amount + " blessure aléatoire"
      : "Principal +" + o.effect.amount;
}
export function powerDescription(c) {
  const e = c.effect;
  return e.action === "draw"
    ? "Piochez " + e.count + " cartes."
    : e.action === "return-to-hand"
      ? "Récupérez un minion de la défausse."
      : "+" +
        e.value +
        " " +
        DOMAIN_LABELS[e.domain] +
        " à tous les minions affectés, pour ce niveau.";
}
