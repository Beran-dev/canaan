import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { newlyReadyObjectives } from "../../src/application/v2/readiness.js";

test("readiness is signalled only on the transition to a ready objective", () => {
  const e = createRegionEngine();
  let s = e.createRun({ seed: 42, config: { handSize: 17 } });
  const first = e.dispatch(s, {
    type: "ASSIGN",
    cardId: "m10",
    objectiveId: "granary",
  });
  assert.equal(first.error, null);
  assert.deepEqual(newlyReadyObjectives(s, first.state, e.evaluate), []);
  const second = e.dispatch(first.state, {
    type: "ASSIGN",
    cardId: "m2",
    objectiveId: "granary",
  });
  assert.equal(second.error, null);
  assert.deepEqual(
    newlyReadyObjectives(first.state, second.state, e.evaluate),
    ["granary"],
  );
  assert.deepEqual(
    newlyReadyObjectives(
      second.state,
      structuredClone(second.state),
      e.evaluate,
    ),
    [],
  );
  assert.deepEqual(
    newlyReadyObjectives(undefined, second.state, e.evaluate),
    [],
  );
  const completed = structuredClone(second.state);
  completed.objectives.find((o) => o.id === "granary").status = "completed";
  assert.deepEqual(
    newlyReadyObjectives(second.state, completed, e.evaluate),
    [],
  );
  const nextRegion = structuredClone(second.state);
  nextRegion.region.index++;
  assert.deepEqual(newlyReadyObjectives(second.state, nextRegion, e.evaluate), [
    "granary",
  ]);
});
test("a partially fulfilled compound objective does not trigger readiness", () => {
  const e = createRegionEngine(),
    s = e.createRun({ seed: 42, config: { handSize: 17 } });
  const after = e.dispatch(s, {
    type: "ASSIGN",
    cardId: "m9",
    objectiveId: "bridge",
  });
  assert.equal(after.error, null);
  assert.deepEqual(newlyReadyObjectives(s, after.state, e.evaluate), []);
});
