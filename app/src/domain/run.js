import { createDeck } from "../content/cards.js";
import { shuffle } from "./random.js";
import { enterLevel } from "./levels.js";
/** @param {number} [seed] @returns {import("./types.js").RunState} */
export function createRun(seed = Date.now()) {
  const state = {
    version: 1,
    rng: seed >>> 0,
    level: 1,
    turn: 1,
    phase: "playing",
    deck: createDeck(),
    hand: [],
    discard: [],
    exhausted: [],
    objectives: [],
    completedSecondaryCount: 0,
    secondaryGeneration: 4,
    rewards: [],
    pendingTurn: null,
    sequence: 0,
    log: [],
  };
  shuffle(state, state.deck);
  enterLevel(state, 1, []);
  return state;
}
