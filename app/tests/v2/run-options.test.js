import test from "node:test";
import assert from "node:assert/strict";
import { JourneySession } from "../../src/application/v2/JourneySession.js";
import {
  resolveRunSeed,
  newRunSeed,
} from "../../src/application/v2/runSeed.js";
import { runOutcome } from "../../src/application/v2/runOutcome.js";
for (const difficulty of ["normal", "hard", "extreme"])
  test(difficulty + " persists and restores its own engine atomically", () => {
    const s = new JourneySession({ seed: 19, difficulty });
    assert.equal(s.send({ type: "END_TURN" }).error, null);
    const b = new JourneySession();
    b.restore(JSON.parse(JSON.stringify(s.exportSave())));
    assert.deepEqual(b.getState(), s.getState());
    assert.equal(b.options.difficulty, difficulty);
    const bad = s.exportSave();
    bad.options.difficulty = "invalid";
    const before = b.getState();
    assert.throws(() => b.restore(bad));
    assert.deepEqual(b.getState(), before);
    assert.equal(b.send({ type: "END_TURN" }).error, null);
  });
test("difficulty restart rejects invalid settings without altering current state", () => {
  const s = new JourneySession();
  const before = s.getState();
  assert.throws(() => s.restart({ difficulty: "invalid" }));
  assert.deepEqual(s.getState(), before);
});
test("seed input accepts zero and uint32 maximum, generates only for empty input", () => {
  let n = 0;
  const generate = () => ++n;
  assert.equal(resolveRunSeed("", generate), 1);
  assert.equal(resolveRunSeed(" ", generate), 2);
  assert.equal(resolveRunSeed("0", generate), 0);
  assert.equal(resolveRunSeed("4294967295"), 4294967295);
  for (const value of ["-1", "4.2", "1e3", "4294967296", "hello"])
    assert.throws(() => resolveRunSeed(value));
  assert.equal(
    newRunSeed({
      getRandomValues: (a) => {
        a[0] = 123;
        return a;
      },
    }),
    123,
  );
});
test("outcome exposes seed, difficulty, persistent recruits and actual trapped groups", () => {
  const session = new JourneySession({ seed: 7, difficulty: "hard" }),
    s = session.getState();
  s.phase = "lost";
  s.defeatReason = "blocked";
  s.region.index = 3;
  const before = structuredClone(s),
    r = runOutcome(s, session.options);
  assert.equal(r.seed, 7);
  assert.equal(r.difficulty, "hard");
  assert.equal(r.progress, 40);
  assert.equal(r.total, 17);
  assert.equal(r.goals.length, 5);
  assert.deepEqual(s, before);
});
