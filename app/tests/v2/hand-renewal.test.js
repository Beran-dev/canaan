import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { moveCard, locations } from "../../src/domain/v2/zones.js";
test("unused hand is discarded before drawing a full fresh hand", () => {
  const engine = createRegionEngine(),
    s = engine.createRun({ seed: 42 });
  const old = s.zones.hand.map((c) => c.id),
    next = s.zones.deck.slice(0, 5).map((c) => c.id);
  const r = engine.dispatch(s, { type: "END_TURN" });
  assert.equal(r.error, null);
  assert.deepEqual(
    r.state.zones.hand.map((c) => c.id),
    next,
  );
  assert(old.every((id) => r.state.zones.discard.some((c) => c.id === id)));
  assert(
    r.events.findLastIndex((e) => e.type === "discard") <
      r.events.findIndex((e) => e.type === "draw"),
  );
});
for (const shortage of [false, true])
  test(`victory recovery is reserved through reshuffle and added after renewal (shortage=${shortage})`, () => {
    const engine = createRegionEngine(),
      s = engine.createRun({ seed: 42, banner: "conquerors" });
    s.objectives[0].condition = { type: "total", amount: 999 };
    delete s.objectives[0].threat;
    const passage = s.objectives.find((o) => o.id === "passage");
    passage.condition = { type: "domain", domain: "guerre", amount: 1 };
    passage.rewards = [];
    moveCard(s, "m3", { objectiveId: "passage" });
    if (shortage)
      for (const c of [...s.zones.deck])
        moveCard(
          s,
          c.id,
          c.type === "minion" ? { objectiveId: "main" } : { zone: "exhausted" },
        );
    const r = engine.dispatch(s, { type: "END_TURN" });
    assert.equal(r.error, null);
    assert.equal(r.state.zones.hand.at(-1).id, "m3");
    assert(!r.events.some((e) => e.type === "draw" && e.cardId === "m3"));
    assert(
      r.events.findIndex((e) => e.type === "recall") >
        r.events.findLastIndex((e) => e.type === "draw"),
    );
    if (!shortage) assert.equal(r.state.zones.hand.length, 6);
    assert.deepEqual(r.state.pendingRecoveries, []);
    assert.equal(
      new Set(
        locations(r.state)
          .flatMap((l) => l.cards)
          .map((c) => c.id),
      ).size,
      17,
    );
  });
