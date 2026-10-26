import { createRun } from "../domain/run.js";
import { dispatch } from "../domain/commands.js";
export function createGameStore(seed) {
  let state = createRun(seed);
  const listeners = new Set();
  return {
    getState: () => structuredClone(state),
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    send(command) {
      const result = dispatch(state, command);
      state = result.state;
      for (const fn of listeners)
        fn(
          structuredClone(state),
          structuredClone(result.events),
          result.error,
        );
      return {
        ...result,
        state: structuredClone(state),
        events: structuredClone(result.events),
      };
    },
    restart(seed = Date.now()) {
      state = createRun(seed);
      for (const fn of listeners) fn(structuredClone(state), [], null);
    },
  };
}
