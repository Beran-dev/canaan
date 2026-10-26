import { createEngine } from "../src/domain/v2/index.js";
const engine = createEngine();
let state = engine.createRun({ seed: 42 });
const result = engine.dispatch(state, { type: "END_TURN" });
console.log(
  JSON.stringify(
    {
      version: result.state.version,
      region: result.state.region.id,
      turn: result.state.turn,
      resources: result.state.resources,
      events: result.events.map((e) => e.type),
      error: result.error,
    },
    null,
    2,
  ),
);
