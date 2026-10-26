import test from "node:test";
import assert from "node:assert/strict";
import { createRun } from "../src/domain/run.js";
import { dispatch } from "../src/domain/commands.js";
import { canStillProgress } from "../src/domain/progression.js";
function trapped() {
  const s = createRun(42),
    cards = [...s.hand, ...s.deck];
  s.hand = cards.filter((c) => c.type === "power");
  s.deck = [];
  s.discard = [];
  s.objectives[0].attached = cards.filter((c) => c.type === "minion");
  return s;
}
test("all minions trapped on locked main ends the run despite recyclable draw powers", () => {
  const s = trapped(),
    r = dispatch(s, { type: "END_TURN" });
  assert.equal(r.error, null);
  assert.equal(r.state.phase, "lost");
  assert.equal(r.state.defeatReason, "blocked");
  assert.equal(r.events.at(-1).type, "defeat");
  assert.equal(s.phase, "playing");
  assert(dispatch(r.state, { type: "END_TURN" }).error);
});
test("a minion in deck or discard keeps a route open", () => {
  for (const zone of ["deck", "discard"]) {
    const s = trapped();
    s[zone].push(s.objectives[0].attached.pop());
    assert(canStillProgress(s));
  }
});
test("completed secondary and unlocked principal must resolve before defeat", () => {
  const s = trapped();
  s.completedSecondaryCount = 2;
  assert(canStillProgress(s));
  s.completedSecondaryCount = 0;
  const secondary = s.objectives[1];
  secondary.attached.push(...s.objectives[0].attached.splice(0, 4));
  secondary.condition = { mode: "count-minions", threshold: 4 };
  assert(canStillProgress(s));
});
test("remaining boosts count only if they can unlock an objective", () => {
  const s = trapped(),
    o = s.objectives[2];
  o.attached.push(
    s.objectives[0].attached.splice(
      s.objectives[0].attached.findIndex((c) => c.id === "m6"),
      1,
    )[0],
  );
  o.condition.threshold = 6;
  assert(canStillProgress(s));
  s.hand = s.hand.filter((c) => c.effect.domain !== "science");
  assert.equal(canStillProgress(s), false);
});
test("pending choices never trigger a blocked defeat", () => {
  const s = trapped();
  for (const phase of ["rewards", "between-levels"]) {
    s.phase = phase;
    assert(canStillProgress(s));
  }
});
