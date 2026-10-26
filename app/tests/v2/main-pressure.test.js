import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { allMembers } from "../../src/domain/v2/zones.js";
const engine = createRegionEngine();
test("principal pressure wounds one living member before upkeep and replays identically", () => {
  const s = engine.createRun({ seed: 42 });
  const result = engine.dispatch(s, { type: "END_TURN" });
  assert.equal(result.error, null);
  assert.equal(
    result.events.filter((e) => e.type === "main-pressure").length,
    1,
  );
  assert.equal(
    allMembers(s).reduce((n, c) => n + c.hp, 0) -
      allMembers(result.state).reduce((n, c) => n + c.hp, 0),
    1,
  );
  assert.deepEqual(engine.dispatch(s, { type: "END_TURN" }), result);
  assert(
    result.events.findIndex((e) => e.type === "main-pressure") <
      result.events.findIndex((e) => e.type === "upkeep"),
  );
});
test("principal pressure excludes exhausted members and respects shields", () => {
  const s = engine.createRun({ seed: 42 });
  for (const zone of ["deck", "hand"])
    for (const c of [...s.zones[zone]])
      if (c.type === "minion") {
        s.zones[zone].splice(s.zones[zone].indexOf(c), 1);
        c.hp = 0;
        c.status = "exhausted";
        s.zones.exhausted.push(c);
      }
  const survivor = s.zones.exhausted.pop();
  survivor.hp = 1;
  survivor.status = "active";
  survivor.shield = 1;
  s.zones.hand.push(survivor);
  const result = engine.dispatch(s, { type: "END_TURN" });
  assert.equal(result.error, null);
  assert.equal(
    result.events.find((e) => e.type === "main-pressure").cardId,
    survivor.id,
  );
  assert(result.events.some((e) => e.type === "protected"));
  assert.equal(
    allMembers(result.state).find((c) => c.id === survivor.id).hp,
    1,
  );
});
test("successful principal skips its global pressure", () => {
  const s = engine.createRun({ seed: 42 });
  s.objectives.find((o) => o.kind === "main").condition = {
    type: "total",
    amount: 0,
  };
  const result = engine.dispatch(s, { type: "END_TURN" });
  assert.equal(result.error, null);
  assert.equal(result.state.phase, "region-complete");
  assert(!result.events.some((e) => e.type === "main-pressure"));
});
