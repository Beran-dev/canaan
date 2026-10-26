import test from "node:test";
import assert from "node:assert/strict";
import { createRun } from "../src/domain/run.js";
import { dispatch } from "../src/domain/commands.js";
import { allCards } from "../src/domain/deck.js";
import { ResolutionDirector } from "../src/application/ResolutionDirector.js";
function fixture() {
  const s = createRun(42);
  s.hand = allCards(s);
  s.deck = [];
  s.discard = [];
  s.exhausted = [];
  s.log = [];
  return s;
}
function send(s, command) {
  const r = dispatch(s, command);
  assert.equal(r.error, null);
  return r;
}
function assign(s, id, target) {
  return send(s, { type: "ASSIGN", cardId: id, objectiveId: target }).state;
}
function conserved(s) {
  assert.equal(allCards(s).length, 17);
  assert.equal(new Set(allCards(s).map((c) => c.id)).size, 17);
}
test("fatal wound trace retains the target at zero before exhaustion and does not reroll", () => {
  let s = assign(fixture(), "m1", "sec0");
  s.objectives[1].attached[0].hp = 1;
  const before = structuredClone(s),
    r = send(s, { type: "END_TURN" }),
    damage = r.events.find((e) => e.type === "damage"),
    exhausted = r.events.find((e) => e.type === "exhausted");
  assert.equal(damage.before, 1);
  assert.equal(damage.after, 0);
  assert.equal(damage.cardId, "m1");
  assert.equal(damage.objectiveId, "sec0");
  assert.equal(damage.snapshot.objectives[1].attached[0].hp, 0);
  assert(!damage.snapshot.exhausted.some((c) => c.id === "m1"));
  assert(!exhausted.snapshot.objectives[1].attached.length);
  assert(exhausted.snapshot.exhausted.some((c) => c.id === "m1"));
  assert(r.events.indexOf(damage) < r.events.indexOf(exhausted));
  assert.deepEqual(s, before);
  for (const e of r.events) conserved(e.snapshot);
  assert.deepEqual(r.state, dispatch(before, { type: "END_TURN" }).state);
});
test("trace snapshots are isolated and journals never contain nested trace frames", () => {
  const s = fixture(),
    r = send(s, { type: "PLAY_POWER", cardId: "p1" });
  assert(!r.state.log.some((e) => e.snapshot));
  for (const e of r.events) {
    assert(!e.snapshot.log.some((item) => item.snapshot));
    conserved(e.snapshot);
  }
  const first = r.events[0].snapshot.hand.length;
  r.state.hand = [];
  assert.equal(r.events[0].snapshot.hand.length, first);
});
test("reinforcement is shown per objective before the power joins exhausted", () => {
  let s = fixture();
  s = assign(s, "m1", "sec0");
  s = assign(s, "m5", "sec1");
  const r = send(s, { type: "PLAY_POWER", cardId: "p2" });
  assert.deepEqual(
    r.events.map((e) => e.type),
    ["power", "boost", "boost", "exhausted"],
  );
  const boosts = r.events.filter((e) => e.type === "boost");
  assert.equal(boosts[0].changes[0].before, 3);
  assert.equal(boosts[0].changes[0].after, 5);
  assert(boosts.every((e) => e.snapshot.hand.some((c) => c.id === "p2")));
  assert(r.events.at(-1).snapshot.exhausted.some((c) => c.id === "p2"));
});
test("secondary achievement, discard, replacement and unlock have independent frames", () => {
  let s = fixture();
  s.completedSecondaryCount = 1;
  s = assign(s, "m1", "sec0");
  s = assign(s, "m3", "sec0");
  const r = send(s, { type: "END_TURN" });
  assert.deepEqual(
    r.events.map((e) => e.type),
    ["secondary", "discard", "replace", "unlock"],
  );
  assert.equal(r.events[0].snapshot.objectives[1].title, "Défendre le passage");
  assert.equal(r.events[0].snapshot.objectives[1].attached.length, 2);
  assert.equal(r.events[1].snapshot.objectives[1].attached.length, 0);
  assert.equal(r.events[1].snapshot.objectives[1].resolvedValue, 7);
  assert.equal(r.events[2].snapshot.objectives[1].title, "Tracer la route");
  assert.equal(r.state.phase, "rewards");
});
test("individual draws and reshuffle are observable and cards stay conserved", () => {
  const s = fixture();
  s.discard = s.hand.splice(0, 2);
  const r = send(s, { type: "PLAY_POWER", cardId: "p1" });
  const types = r.events.map((e) => e.type);
  assert(types.indexOf("discard") < types.indexOf("shuffle"));
  assert.equal(types.filter((t) => t === "draw").length, 2);
  for (const e of r.events) conserved(e.snapshot);
});
test("director commits ordered intermediate states then exactly the final state", async () => {
  const before = { value: 0 },
    after = { value: 3 },
    frames = [],
    seen = [];
  const director = new ResolutionDirector({
    render: (s) => frames.push(s.value),
    present: async ({ event, before, commit }) => {
      seen.push([event.id, before.value]);
      commit();
    },
  });
  assert.equal(
    await director.play(before, after, [
      { id: 1, snapshot: { value: 1 } },
      { id: 2, snapshot: { value: 2 } },
    ]),
    true,
  );
  assert.deepEqual(seen, [
    [1, 0],
    [2, 1],
  ]);
  assert.deepEqual(frames, [1, 2, 3]);
  assert.equal(director.busy, false);
});
test("cancelling an old playback prevents a late commit into the new run", async () => {
  let release, entered;
  const started = new Promise((resolve) => (entered = resolve)),
    gate = new Promise((resolve) => (release = resolve));
  const frames = [];
  const director = new ResolutionDirector({
    render: (s) => frames.push(s.value),
    present: async ({ commit }) => {
      entered();
      await gate;
      commit();
    },
  });
  const old = director.play({ value: 0 }, { value: 2 }, [
    { snapshot: { value: 1 } },
  ]);
  await started;
  director.cancel();
  release();
  assert.equal(await old, false);
  assert.deepEqual(frames, []);
  assert.equal(director.busy, false);
});
test("skip releases pending delays, keeps order, and stops at reward state without choosing", async () => {
  let entered;
  const started = new Promise((resolve) => (entered = resolve));
  const frames = [];
  const director = new ResolutionDirector({
    render: (s) => frames.push(s.phase),
    present: async ({ commit, wait }) => {
      entered();
      await wait(60000);
      commit();
    },
  });
  const running = director.play({ phase: "playing" }, { phase: "rewards" }, [
    { snapshot: { phase: "playing" } },
    { snapshot: { phase: "rewards" } },
  ]);
  await started;
  assert.equal(director.busy, true);
  director.finish();
  await running;
  assert.deepEqual(frames, ["playing", "rewards", "rewards"]);
  assert.equal(director.busy, false);
});
test("presentation failure releases busy state so the UI can synchronize safely", async () => {
  const director = new ResolutionDirector({
    render: () => {},
    present: async () => {
      throw Error("visual");
    },
  });
  await assert.rejects(
    () => director.play({}, {}, [{ snapshot: {} }]),
    /visual/,
  );
  assert.equal(director.busy, false);
});

test("a late old presentation cannot overwrite a newer playback or its busy flag", async () => {
  let releaseOld, releaseNew, enteredOld, enteredNew;
  const oldGate = new Promise((r) => (releaseOld = r)),
    newGate = new Promise((r) => (releaseNew = r));
  const oldStarted = new Promise((r) => (enteredOld = r)),
    newStarted = new Promise((r) => (enteredNew = r)),
    frames = [];
  const director = new ResolutionDirector({
    render: (s) => frames.push(s.id),
    present: async ({ event, commit }) => {
      if (event.id === "old") {
        enteredOld();
        await oldGate;
      } else {
        enteredNew();
        await newGate;
      }
      commit();
    },
  });
  const old = director.play({ id: 0 }, { id: "old-final" }, [
    { id: "old", snapshot: { id: "old" } },
  ]);
  await oldStarted;
  const newer = director.play({ id: 0 }, { id: "new-final" }, [
    { id: "new", snapshot: { id: "new" } },
  ]);
  await newStarted;
  releaseOld();
  assert.equal(await old, false);
  assert.equal(director.busy, true);
  assert.deepEqual(frames, []);
  releaseNew();
  assert.equal(await newer, true);
  assert.deepEqual(frames, ["new", "new-final"]);
  assert.equal(director.busy, false);
});
