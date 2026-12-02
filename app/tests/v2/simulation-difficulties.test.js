import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import {
  SIMULATION_DIFFICULTIES,
  advancement,
} from "../../scripts/lib/simulation-difficulties.mjs";
test("simulation without snapshots produces the exact same state and gameplay events", () => {
  const full = createRegionEngine({ journey: true }),
    fast = createRegionEngine({
      journey: true,
      captureSnapshots: false,
      protectEvaluationInputs: false,
    });
  let a = full.createRun({ seed: 42 }),
    b = fast.createRun({ seed: 42 });
  assert.deepEqual(a, b);
  for (const c of [{ type: "END_TURN" }, { type: "END_TURN" }]) {
    const x = full.dispatch(a, c),
      y = fast.dispatch(b, c);
    assert.equal(x.error, null);
    assert.equal(y.error, null);
    assert.deepEqual(x.state, y.state);
    assert.deepEqual(
      x.events.map(({ snapshot, ...e }) => e),
      y.events,
    );
    a = x.state;
    b = y.state;
  }
});
for (const [id, { label, ...camp }] of Object.entries(SIMULATION_DIFFICULTIES))
  test(id + " camp uses only its configured food and healing", () => {
    const e = createRegionEngine({ journey: true, camp });
    const s = e.createRun({ seed: 42 });
    s.resources.supplies = 0;
    s.objectives[0].condition = { type: "total", amount: 0 };
    const r = e.dispatch(s, { type: "END_TURN" });
    assert.equal(r.error, null);
    assert.equal(r.state.phase, "camp");
    assert.equal(r.state.resources.supplies, camp.supplies);
    assert.equal(r.state.journey.healingRemaining, camp.healing);
    if (id === "normal") assert.equal(r.state.rulesetId, "canaan.v2.journey.11");
    else assert.notEqual(r.state.rulesetId, "canaan.v2.journey.11");
  });
test("advancement counts only completed stages and distinguishes victory", () => {
  assert.equal(advancement({ phase: "lost", region: { index: 1 } }), 0);
  assert.equal(advancement({ phase: "lost", region: { index: 5 } }), 80);
  assert.equal(advancement({ phase: "won", region: { index: 5 } }), 100);
  assert.equal(advancement({ phase: "camp", region: { index: 2 } }), 40);
});
