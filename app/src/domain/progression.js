import { progress, complete } from "./objectives.js";
/** Conservative reachability: ignore draw order, but never count exhausted cards. */
export function canStillProgress(state) {
  if (state.phase !== "playing") return true;
  const available = [...state.hand, ...state.deck, ...state.discard];
  if (available.some((c) => c.type === "minion" && c.hp > 0)) return true;
  const boosts = available.filter(
    (c) => c.type === "power" && c.effect.action === "boost-domain",
  );
  const potential = (o) => {
    let value = progress(o);
    for (const power of boosts) {
      if (
        o.condition.mode === "sum-total" ||
        (o.condition.mode === "sum-domain" &&
          o.condition.domain === power.effect.domain)
      )
        value += o.attached.length * power.effect.value;
    }
    return value;
  };
  if (
    state.objectives
      .slice(1)
      .some(
        (o) =>
          o.status === "active" &&
          (complete(o) || potential(o) >= o.condition.threshold),
      )
  )
    return true;
  const main = state.objectives[0];
  return (
    state.completedSecondaryCount >= main.requiredSecondaryCount &&
    potential(main) >= main.baseThreshold
  );
}
