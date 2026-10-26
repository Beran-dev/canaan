import { allMembers, locations } from "../../domain/v2/zones.js";
import { JOURNEY_STAGES, routeNode } from "../../content/v2/journey.js";
export function runOutcome(state, options) {
  const members = allMembers(state),
    owned = locations(state, { includeBurned: true }).flatMap((l) => l.cards),
    won = state.phase === "won";
  const free = [
    ...state.zones.hand,
    ...state.zones.deck,
    ...state.zones.discard,
  ].filter((c) => c.type === "minion" && c.hp > 0);
  return {
    won,
    reason: state.defeatReason ?? null,
    seed: options.seed,
    difficulty: options.difficulty ?? "normal",
    turns: state.journey.totalTurns + (won ? 0 : state.turn),
    progress: won
      ? 100
      : Math.round((100 * (state.region.index - 1)) / JOURNEY_STAGES),
    path: state.journey.path.map((id) => routeNode(id)?.name ?? id),
    food: state.resources.supplies,
    free: free.length,
    engaged: state.objectives.reduce((n, o) => n + o.attached.length, 0),
    exhausted: state.zones.exhausted.filter((c) => c.type === "minion").length,
    lost: state.zones.burned.filter((c) => c.type === "minion").length,
    recruited: owned.filter((c) => c.type === "minion" && c.definitionId)
      .length,
    hp: members.reduce((n, c) => n + c.hp, 0),
    total: state.cardCount,
    preparations: [...state.region.preparations],
    goals: state.objectives
      .filter((o) => o.status === "active")
      .map((o) => ({
        id: o.id,
        title: o.title,
        attached: o.attached.length,
        condition: structuredClone(o.condition),
      })),
  };
}
