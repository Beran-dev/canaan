import test from "node:test";
import assert from "node:assert/strict";
import { AssignmentMotion, canOverlapAssignment } from "../../src/ui/v2/AssignmentMotion.js";
import { V2App } from "../../src/ui/v2/V2App.js";
import { createCampaignEngine } from "../../src/application/v2/createCampaignEngine.js";
import { moveCard } from "../../src/domain/v2/zones.js";

test("only assignments without consequences overlap; real entry damage and heroic information remain sequential", () => {
  const engine = createCampaignEngine();
  const make = () => engine.createRun({ seed: 42, heroId: "eshara" });
  for (const [cardId, objectiveId, expected] of [["m10", "warm-oven", true], ["m10", "evacuation", false], ["m5", "warm-oven", false]]) {
    const state = make(); moveCard(state, cardId, { zone: "hand" });
    const command = { type: "ASSIGN", cardId, objectiveId };
    assert.equal(canOverlapAssignment(command, engine.dispatch(state, command)), expected);
  }
  const command = { type: "ASSIGN" }, base = { state: { phase: "playing" }, events: [{ type: "assigned" }] };
  for (const patch of [{ error: "invalid" }, { state: { phase: "lost" } }, { state: { phase: "awaiting-choice", decision: {} } }, { events: [] }]) {
    assert.equal(canOverlapAssignment(command, { ...base, ...patch }), false);
  }
  assert.equal(canOverlapAssignment({ type: "END_TURN" }, base), false);
});

test("two flights coexist, survive DOM replacement and finish without timers or hidden tokens", async () => {
  const previous = globalThis.matchMedia;
  globalThis.matchMedia = () => ({ matches: false });
  try {
    const token = () => ({ style: {}, querySelector: () => null });
    let tokens = { m1: token(), m2: token() };
    const root = { querySelector: selector => tokens[selector.match(/"(.*?)"/)[1]] };
    let active = 0, peak = 0, cleaned = 0;
    const motion = new AssignmentMotion(root, () => 1, {
      fly: async (source, target, ctx, cleanups) => {
        active++; peak = Math.max(peak, active);
        cleanups.push(() => { active--; cleaned++; });
        await ctx.wait(60000);
      },
    });
    const first = motion.start("m1", {}), second = motion.start("m2", {});
    await Promise.resolve();
    assert.equal(peak, 2);
    tokens = { m1: token(), m2: token() }; motion.sync();
    assert.equal(tokens.m1.style.visibility, "hidden");
    assert.equal(tokens.m2.style.visibility, "hidden");
    motion.finish(); await Promise.all([first, second]);
    assert.equal(motion.jobs.size, 0);
    assert.equal(active, 0); assert.equal(cleaned, 2);
    assert.equal(tokens.m1.style.visibility, "");
    assert.equal(tokens.m2.style.visibility, "");
    motion.finish(); assert.equal(cleaned, 2);
  } finally { globalThis.matchMedia = previous; }
});

test("reduced motion and cancellation before flight start create no lingering effect", async () => {
  const previous = globalThis.matchMedia;
  try {
    const token = { style: {}, querySelector: () => null };
    let calls = 0;
    const motion = new AssignmentMotion({ querySelector: () => token }, () => 1, { fly: () => { calls++; } });
    globalThis.matchMedia = () => ({ matches: true });
    assert.equal(motion.start("m1", {}), undefined);
    assert.equal(motion.jobs.size, 0);
    globalThis.matchMedia = () => ({ matches: false });
    const done = motion.start("m1", {}); motion.finish(); await done;
    assert.equal(calls, 0); assert.equal(motion.jobs.size, 0);
    assert.equal(token.style.visibility, "");
  } finally { globalThis.matchMedia = previous; }
});

test("controller commits overlapping assignments immediately; END_TURN flushes flights; invalid actions preserve them", () => {
  const engine = createCampaignEngine();
  let state = engine.createRun({ seed: 42, heroId: "eshara" });
  for (const id of ["m10", "m11"]) moveCard(state, id, { zone: "hand" });
  let saved = 0, started = 0, finished = 0, presented = 0;
  const app = Object.create(V2App.prototype);
  Object.assign(app, {
    display: state, busy: false,
    session: { engine, send: command => { const r = engine.dispatch(state, command); if (!r.error) state = r.state; return r; } },
    assignmentMotion: { source: () => ({}), start: () => started++, finish: () => finished++ },
    audio: { unlock() {}, play() {} }, dialog: { close() {} }, announcer: {},
    render(s) { assert.equal(s, state); }, saveCurrent() { saved++; }, notice() {},
    present(s) { presented++; assert.equal(s, state); assert.equal(finished, 1); },
  });
  for (const cardId of ["m10", "m11"]) app.send({ type: "ASSIGN", cardId, objectiveId: "warm-oven" });
  assert.equal(started, 2); assert.equal(saved, 2); assert.equal(presented, 0);
  assert.equal(app.busy, false); assert.equal(app.display, state);
  assert.equal(state.objectives.find(o => o.id === "warm-oven").attached.length, 2);
  app.send({ type: "ASSIGN", cardId: "m10", objectiveId: "warm-oven" });
  assert.equal(finished, 0); assert.equal(saved, 2);
  app.send({ type: "END_TURN" });
  assert.equal(finished, 1); assert.equal(presented, 1); assert.equal(saved, 3);
});
