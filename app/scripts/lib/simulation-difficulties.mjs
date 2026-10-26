import { DIFFICULTIES } from "../../src/content/v2/difficulties.js";
export const SIMULATION_DIFFICULTIES = DIFFICULTIES;
export function advancement(state) {
  if (state.phase === "won") return 100;
  return Math.min(
    100,
    20 *
      (state.region.index -
        1 +
        (["camp", "route-choice"].includes(state.phase) ? 1 : 0)),
  );
}
