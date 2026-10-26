import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import {
  candidates,
  excellentPlan,
  rankRun,
} from "../../scripts/lib/player-profiles.mjs";
test("random profile enumerates only accepted playing actions without mutating state", () => {
  const e = createRegionEngine({ journey: true }),
    s = e.createRun({ seed: 42 });
  const before = structuredClone(s);
  for (const c of candidates(s))
    assert.equal(e.dispatch(s, c).error, null, JSON.stringify(c));
  assert.deepEqual(s, before);
});
test("excellent player plans an accepted batch from visible hand", () => {
  const e = createRegionEngine({ journey: true });
  let s = e.createRun({ seed: 7 });
  const commands = excellentPlan(e, s);
  assert(commands.length);
  for (const c of commands) {
    const r = e.dispatch(s, c);
    assert.equal(r.error, null);
    s = r.state;
  }
});
test("optional decisions expose refusal to random player", () => {
  const s = {
    phase: "awaiting-choice",
    decision: { id: "d", canSkip: true, options: [{ id: "a" }, { id: "b" }] },
  };
  assert.equal(candidates(s).length, 3);
  assert.equal(candidates(s).at(-1).type, "SKIP_REWARD");
});
test("oracle ranking prioritizes victory, then progression and survival", () => {
  const r = {
    phase: "lost",
    region: 5,
    burned: 0,
    exhausted: 0,
    hp: 40,
    turns: 10,
  };
  assert(rankRun({ ...r, phase: "won", hp: 1, turns: 50 }) > rankRun(r));
  assert(rankRun(r) > rankRun({ ...r, region: 4 }));
});
import {
  profileAction,
  PLAYER_PROFILES,
} from "../../scripts/lib/player-profiles.mjs";
import { run as simulateProfile } from "../../scripts/lib/profile-run.mjs";
test("mediocre player uses a new 50 percent coin per atomic decision", () => {
  const e = createRegionEngine({ journey: true }),
    s = e.createRun({ seed: 42 });
  const good = profileAction(e, s, "mediocre", () => 0.4999);
  assert.equal(good.source, "advised");
  assert.deepEqual(good.command, excellentPlan(e, s)[0]);
  const rolls = [0.5, 0];
  const randomChoice = profileAction(e, s, "mediocre", () => rolls.shift());
  assert.equal(randomChoice.source, "random");
  assert.deepEqual(randomChoice.command, candidates(s)[0]);
  assert.equal(e.dispatch(s, randomChoice.command).error, null);
});
test("mediocre profile replays deterministically with a separate behavior RNG", () => {
  const route = ["marsh", "oasis", "highlands", "canaan"];
  const a = simulateProfile(42, "builders", route, "mediocre"),
    b = simulateProfile(42, "builders", route, "mediocre");
  assert.deepEqual(a, b);
  assert(a.stats.advisedActions > 0 && a.stats.randomActions > 0);
});

import { upgradeProfiles } from "../../scripts/lib/profile-schema.mjs";
for (const [id, threshold] of [
  ["mediocre", 1 / 2],
  ["medium", 2 / 3],
  ["good", 3 / 4],
])
  test(id + " respects its exact probability threshold", () => {
    const e = createRegionEngine({ journey: true }),
      s = e.createRun({ seed: 42 });
    assert.equal(PLAYER_PROFILES[id].adviceProbability, threshold);
    assert.equal(
      profileAction(e, s, id, () => threshold - 1e-8).source,
      "advised",
    );
    const rolls = [threshold, 0];
    const chosen = profileAction(e, s, id, () => rolls.shift());
    assert.equal(chosen.source, "random");
    assert.equal(e.dispatch(s, chosen.command).error, null);
  });
test("legacy results migrate to excellent and mediocre without changing replay commands", () => {
  const input = {
    protocol: { profiles: ["good", "medium"] },
    cells: [
      {
        selected: {
          good: { save: { commands: [{ type: "END_TURN" }] } },
          medium: {
            style: "medium",
            stats: { mediumGood: 3, mediumRandom: 4 },
            save: { commands: [{ type: "END_TURN" }] },
          },
        },
      },
    ],
  };
  const before = structuredClone(input),
    result = upgradeProfiles(input);
  assert.deepEqual(input, before);
  assert.deepEqual(
    result.cells[0].selected.excellent.save,
    input.cells[0].selected.good.save,
  );
  assert.deepEqual(
    result.cells[0].selected.mediocre.save,
    input.cells[0].selected.medium.save,
  );
  assert.equal(result.cells[0].selected.mediocre.stats.advisedActions, 3);
  assert(!result.cells[0].selected.good);
  assert(!result.cells[0].selected.medium);
  assert.deepEqual(upgradeProfiles(result), result);
});
test("unknown mixed profiles are rejected instead of silently becoming excellent", () => {
  assert.throws(() => profileAction(null, {}, "typo", () => 0), /Unknown/);
});
