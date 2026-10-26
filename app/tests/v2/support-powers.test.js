import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { moveCard, findCard, allMembers } from "../../src/domain/v2/zones.js";
import { canTargetObjective } from "../../src/ui/v2/dragTargets.js";
function offer() {
  const e = createRegionEngine(),
    s = e.createRun({ seed: 42 });
  s.objectives[0].condition = { type: "total", amount: 999 };
  delete s.objectives[0].threat;
  const i = s.region.remaining.findIndex((o) => o.id === "altar"),
    [o] = s.region.remaining.splice(i, 1);
  s.objectives[1] = {
    ...o,
    condition: { type: "total", amount: 0 },
    attached: [],
    status: "active",
    bornTurn: 0,
  };
  const r = e.dispatch(s, { type: "END_TURN" });
  assert.equal(r.error, null);
  assert(
    r.state.decision.options.every((o) => o.cardPreview?.type === "power"),
  );
  return { e, s: r.state };
}
for (const [definition, effect] of [
  ["traveler-balm", "heal-objective"],
  ["watchfire", "shield-objective"],
])
  test(definition + " can be earned, targeted and exhausted", () => {
    let { e, s } = offer();
    let r = e.dispatch(s, {
      type: "CHOOSE_DECISION",
      decisionId: s.decision.id,
      optionId: definition,
    });
    assert.equal(r.error, null);
    s = r.state;
    assert.equal(s.cardCount, 18);
    const card = [...s.zones.discard, ...s.zones.hand, ...s.zones.deck].find(
      (c) => c.definitionId === definition,
    );
    assert(card);
    moveCard(s, card.id, { zone: "hand" });
    moveCard(s, "m1", { objectiveId: "main" });
    moveCard(s, "m2", { objectiveId: "main" });
    const o = s.objectives[0];
    o.attached[0].hp = 1;
    o.attached[1].hp = 2;
    assert(canTargetObjective(s, card, o));
    const before = structuredClone(s);
    r = e.dispatch(s, {
      type: "PLAY_POWER",
      cardId: card.id,
      objectiveId: o.id,
    });
    assert.equal(r.error, null);
    assert.deepEqual(s, before);
    assert.equal(findCard(r.state, card.id).zone, "exhausted");
    assert.equal(r.state.resources.command, 1);
    if (effect === "heal-objective")
      assert.deepEqual(
        r.state.objectives[0].attached.map((c) => c.hp),
        [2, 3],
      );
    else assert(r.state.objectives[0].attached.every((c) => c.shield === 1));
    assert(
      e.dispatch(r.state, {
        type: "PLAY_POWER",
        cardId: card.id,
        objectiveId: o.id,
      }).error,
    );
  });
test("support offers can be ignored without creating a card", () => {
  const { e, s } = offer();
  const r = e.dispatch(s, { type: "SKIP_REWARD", decisionId: s.decision.id });
  assert.equal(r.error, null);
  assert.equal(r.state.cardCount, 17);
});
test("foragers grant one additional food in total per region across simultaneous successes", () => {
  const e = createRegionEngine(),
    s = e.createRun({ seed: 42, config: { handSize: 17, suppliesStart: 0 } });
  s.objectives[0].condition = { type: "total", amount: 999 };
  delete s.objectives[0].threat;
  for (const [index, id, amount] of [
    [1, "m9", 4],
    [2, "m10", 2],
  ]) {
    const o = s.objectives[index];
    o.condition = { type: "total", amount: 0 };
    o.rewards = [{ type: "gain-supplies", amount }];
    moveCard(s, id, { objectiveId: o.id });
    findCard(s, id).card.talent = "forager";
  }
  const r = e.dispatch(s, { type: "END_TURN" });
  assert.equal(r.error, null);
  assert.equal(r.state.resources.supplies, 6);
});
