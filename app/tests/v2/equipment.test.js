import { findCard } from "../../src/domain/v2/zones.js";
import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { canTargetObjective } from "../../src/ui/v2/dragTargets.js";
test("equipment offers only participants, rejecting outsiders atomically", () => {
  const e = createRegionEngine(),
    s = e.createRun({ seed: 42, config: { handSize: 17 } });
  for (const [id, objectiveId] of [
    ["m3", "passage"],
    ["m1", "passage"],
    ["m10", "main"],
  ]) {
    const i = s.zones.hand.findIndex((c) => c.id === id);
    s.objectives
      .find((o) => o.id === objectiveId)
      .attached.push(s.zones.hand.splice(i, 1)[0]);
  }
  const result = e.dispatch(s, { type: "END_TURN" });
  assert.equal(result.error, null);
  const decision = result.state.decision;
  assert.deepEqual(decision.options.map((o) => o.cardId).sort(), ["m1", "m3"]);
  assert(decision.options.every((o) => o.equipment.domain === "guerre"));
  for (const id of ["m2", "m10"]) {
    const bad = e.dispatch(result.state, {
      type: "CHOOSE_DECISION",
      decisionId: decision.id,
      optionId: id,
    });
    assert(bad.error);
    assert.deepEqual(bad.state, result.state);
    assert.deepEqual(bad.events, []);
  }
  const good = e.dispatch(result.state, {
    type: "CHOOSE_DECISION",
    decisionId: decision.id,
    optionId: "m1",
  });
  assert.equal(good.error, null);
  assert.equal(findCard(good.state, "m1").card.equipment.domain, "guerre");
});
test("drag targets accept affordable targeted powers only on occupied active objectives", () => {
  const e = createRegionEngine(),
    s = e.createRun({ seed: 42, config: { handSize: 17 } }),
    o = s.objectives.find((o) => o.id === "passage"),
    boost = s.zones.hand.find((c) => c.id === "p2"),
    draw = s.zones.hand.find((c) => c.id === "p1");
  assert.equal(canTargetObjective(s, boost, o), false);
  o.attached.push(s.zones.hand.find((c) => c.id === "m3"));
  assert.equal(canTargetObjective(s, boost, o), true);
  assert.equal(canTargetObjective(s, draw, o), false);
  s.resources.command = 0;
  assert.equal(canTargetObjective(s, boost, o), false);
  s.resources.command = 2;
  o.status = "completed";
  assert.equal(canTargetObjective(s, boost, o), false);
});
