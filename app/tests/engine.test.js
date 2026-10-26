import test from "node:test";
import assert from "node:assert/strict";
import { createRun } from "../src/domain/run.js";
import { dispatch } from "../src/domain/commands.js";
import { allCards, draw } from "../src/domain/deck.js";
import { progress, pressure } from "../src/domain/objectives.js";
import { createGameStore } from "../src/application/store.js";
import { loadAudioPreferences } from "../src/infrastructure/preferences.js";
const send = (s, c) => {
  const r = dispatch(s, c);
  assert.equal(r.error, null, r.error);
  return r.state;
};
function invariant(s) {
  const cards = allCards(s);
  assert.equal(cards.length, 17);
  assert.equal(new Set(cards.map((c) => c.id)).size, 17);
  for (const c of cards)
    if (c.type === "minion") {
      assert(c.hp >= 0 && c.hp <= c.maxHp);
      assert(c.baseDomains);
    }
}
function fixture() {
  const s = createRun(10);
  s.hand = allCards(s);
  s.deck = [];
  s.discard = [];
  s.exhausted = [];
  for (const o of s.objectives) o.attached = [];
  s.log = [];
  return s;
}
function assign(s, id, target) {
  return send(s, { type: "ASSIGN", cardId: id, objectiveId: target });
}
function frozen(o) {
  Object.freeze(o);
  for (const v of Object.values(o))
    if (v && typeof v === "object" && !Object.isFrozen(v)) frozen(v);
  return o;
}
test("seeded initial setup conserves 17 cards, 5 in hand and independent instances", () => {
  const a = createRun(42),
    b = createRun(42);
  assert.deepEqual(a, b);
  assert.equal(a.hand.length, 5);
  assert.equal(a.deck.length, 12);
  invariant(a);
  a.hand[0].name = "changed";
  assert.notEqual(a.hand[0].name, b.hand[0].name);
});
test("commands do not mutate their input, including nested card properties", () => {
  const initial = frozen(fixture());
  const next = assign(initial, "m1", "sec0");
  assert.equal(initial.hand.length, 17);
  assert.equal(next.hand.length, 16);
  invariant(next);
});
test("invalid assignment and unavailable power are atomic rejections", () => {
  const s = fixture();
  for (const cmd of [
    { type: "ASSIGN", cardId: "p2", objectiveId: "sec0" },
    { type: "PLAY_POWER", cardId: "p2" },
    { type: "PLAY_POWER", cardId: "p5" },
  ]) {
    const r = dispatch(s, cmd);
    assert(r.error);
    assert.strictEqual(r.state, s);
    assert.deepEqual(r.events, []);
  }
});
test("reinforcement is exhausted, persists through discard, and cannot be replayed", () => {
  let s = fixture();
  s = assign(s, "m1", "sec0");
  s = send(s, { type: "PLAY_POWER", cardId: "p2" });
  assert.equal(s.objectives[1].attached[0].domains.guerre, 5);
  assert(s.exhausted.some((c) => c.id === "p2"));
  assert(!s.discard.some((c) => c.id === "p2"));
  assert(dispatch(s, { type: "PLAY_POWER", cardId: "p2" }).error);
  s = assign(s, "m2", "sec0");
  s = send(s, { type: "END_TURN" });
  assert.equal(s.phase, "rewards");
  assert.equal(s.discard.find((c) => c.id === "m1").domains.guerre, 5);
  invariant(s);
});
test("draw power is discarded and does not consume the reinforcement zone", () => {
  let s = fixture();
  s.deck = s.hand.splice(0, 2);
  const before = s.hand.length;
  s = send(s, { type: "PLAY_POWER", cardId: "p1" });
  assert.equal(s.hand.length, before + 1);
  assert(s.discard.some((c) => c.id === "p1"));
  assert.equal(s.exhausted.length, 0);
  invariant(s);
});
test("recall restores first discarded minion and retains its wounds", () => {
  let s = fixture();
  const c = s.hand.splice(
    s.hand.findIndex((c) => c.id === "m2"),
    1,
  )[0];
  c.hp = 1;
  s.discard.push(c);
  s = send(s, { type: "PLAY_POWER", cardId: "p5" });
  assert.equal(s.hand.find((c) => c.id === "m2").hp, 1);
  assert(s.discard.some((c) => c.id === "p5"));
  invariant(s);
});
test("multiple secondaries resolve once, reward queue locks play and counts cumulatively", () => {
  let s = fixture();
  for (const [c, o] of [
    ["m1", "sec0"],
    ["m3", "sec0"],
    ["m5", "sec1"],
    ["m6", "sec1"],
  ])
    s = assign(s, c, o);
  s = send(s, { type: "END_TURN" });
  assert.equal(s.completedSecondaryCount, 2);
  assert.equal(s.rewards.length, 2);
  assert.equal(s.phase, "rewards");
  assert(dispatch(s, { type: "END_TURN" }).error);
  assert(
    dispatch(s, { type: "ASSIGN", cardId: "m2", objectiveId: "main" }).error,
  );
  s = send(s, { type: "CHOOSE_REWARD", choice: "reduce-main" });
  assert.equal(s.rewards.length, 1);
  s = send(s, { type: "CHOOSE_REWARD", choice: "reduce-main" });
  assert.equal(s.phase, "playing");
  assert.equal(s.turn, 2);
  assert.equal(s.objectives[0].baseThreshold, 16);
  assert.equal(s.completedSecondaryCount, 2);
  assert.equal(s.objectives[1].attached.length, 0);
  assert(dispatch(s, { type: "CHOOSE_REWARD", choice: "draw" }).error);
  invariant(s);
});
test("pressure is stable, applies only to occupied incomplete objectives and disappears", () => {
  let s = fixture();
  s = assign(s, "m5", "sec1");
  s = send(s, { type: "END_TURN" });
  assert.equal(s.objectives[0].condition.threshold, 19);
  s = send(s, { type: "END_TURN" });
  assert.equal(s.objectives[0].condition.threshold, 19);
  s = assign(s, "m6", "sec1");
  s = send(s, { type: "END_TURN" });
  s = send(s, { type: "CHOOSE_REWARD", choice: "reduce-main" });
  assert.equal(s.objectives[0].condition.threshold, 17);
  invariant(s);
});
test("wounds persist in place; minion at zero is exhausted exactly once", () => {
  let s = fixture();
  s = assign(s, "m1", "sec0");
  s = send(s, { type: "END_TURN" });
  assert.equal(s.objectives[1].attached[0].hp, 1);
  s = send(s, { type: "END_TURN" });
  assert.equal(s.objectives[1].attached.length, 0);
  assert.equal(s.exhausted.find((c) => c.id === "m1").hp, 0);
  s = send(s, { type: "END_TURN" });
  assert.equal(s.exhausted.filter((c) => c.id === "m1").length, 1);
  invariant(s);
});
test("main cannot resolve before quota even if threshold reached", () => {
  let s = fixture();
  for (const id of ["m1", "m2", "m3", "m4", "m5", "m6"])
    s = assign(s, id, "main");
  assert(progress(s.objectives[0]) >= 18);
  s = send(s, { type: "END_TURN" });
  assert.equal(s.level, 1);
  assert.equal(s.phase, "playing");
  invariant(s);
});
test("main resolves after same-turn secondary quota and before pressure", () => {
  let s = fixture();
  s.completedSecondaryCount = 1;
  for (const [c, o] of [
    ["m1", "sec0"],
    ["m3", "sec0"],
    ["m2", "main"],
    ["m4", "main"],
    ["m5", "main"],
    ["m6", "main"],
    ["m7", "main"],
    ["m8", "main"],
  ])
    s = assign(s, c, o);
  s = send(s, { type: "END_TURN" });
  assert.equal(s.phase, "rewards");
  s = send(s, { type: "CHOOSE_REWARD", choice: "reduce-main" });
  assert.equal(s.level, 2);
  assert.equal(s.phase, "between-levels");
  assert(dispatch(s, { type: "END_TURN" }).error);
  s = send(s, { type: "CONTINUE" });
  assert.equal(s.phase, "playing");
  invariant(s);
});
test("level transition recovers exhausted powers/minions, resets buffs, preserves other wounds", () => {
  let s = fixture();
  s = assign(s, "m1", "main");
  s = send(s, { type: "PLAY_POWER", cardId: "p2" });
  const survivor = s.hand.find((c) => c.id === "m2");
  survivor.hp = 1;
  const tired = s.hand.splice(
    s.hand.findIndex((c) => c.id === "m3"),
    1,
  )[0];
  tired.hp = 0;
  tired.status = "exhausted";
  s.exhausted.push(tired);
  s.objectives[0].condition.threshold = 0;
  s.objectives[0].baseThreshold = 0;
  s.completedSecondaryCount = 2;
  s = send(s, { type: "END_TURN" });
  assert.equal(s.level, 2);
  assert.equal(s.exhausted.length, 0);
  const cards = allCards(s);
  assert.equal(cards.find((c) => c.id === "m1").domains.guerre, 3);
  assert.equal(cards.find((c) => c.id === "m2").hp, 1);
  assert.equal(cards.find((c) => c.id === "m3").hp, 3);
  const power = cards.find((c) => c.id === "p2");
  assert.equal(power.status, "ready");
  assert(!Object.hasOwn(power, "hp"));
  invariant(s);
});
test("discard reshuffles on demand but exhausted powers stay out of circulation", () => {
  let s = fixture();
  s = assign(s, "m1", "main");
  s = send(s, { type: "PLAY_POWER", cardId: "p2" });
  s.discard = s.hand.splice(0);
  draw(s, 20, []);
  assert(!s.hand.some((c) => c.id === "p2"));
  assert(s.exhausted.some((c) => c.id === "p2"));
  invariant(s);
});
test("defeat excludes exhausted cards and cannot accept further play", () => {
  const s = fixture();
  s.exhausted = s.hand
    .filter((c) => c.type === "minion")
    .map((c) => ({ ...c, hp: 0, status: "exhausted" }));
  s.hand = s.hand.filter((c) => c.type === "power");
  const next = send(s, { type: "END_TURN" });
  assert.equal(next.phase, "lost");
  assert(dispatch(next, { type: "PLAY_POWER", cardId: "p1" }).error);
  invariant(next);
});
test("third main ends run with victory; no phantom fourth level", () => {
  const s = fixture();
  s.level = 3;
  s.objectives[0].condition.threshold = 0;
  s.completedSecondaryCount = 3;
  const next = send(s, { type: "END_TURN" });
  assert.equal(next.phase, "won");
  assert.equal(next.level, 3);
  assert(dispatch(next, { type: "END_TURN" }).error);
  invariant(next);
});
test("store snapshots isolate subscribers and unsubscribe works", () => {
  const store = createGameStore(10);
  const first = store.getState();
  first.hand.length = 0;
  assert.equal(store.getState().hand.length, 5);
  let count = 0;
  const stop = store.subscribe((s) => {
    count++;
    s.hand = [];
  });
  store.send({ type: "END_TURN" });
  assert.equal(count, 1);
  assert.equal(store.getState().hand.length, 5);
  stop();
  store.restart(10);
  assert.equal(count, 1);
  assert.deepEqual(store.getState(), createRun(10));
});
test("audio preferences tolerate corrupt storage and clamp values", () => {
  assert.equal(loadAudioPreferences({ getItem: () => "{bad" }).music, 0.35);
  assert.deepEqual(
    loadAudioPreferences({
      getItem: () => '{"music":9,"effects":-1,"muted":true}',
    }),
    { music: 1, effects: 0, muted: true },
  );
});

test("store command results and event subscribers cannot mutate the internal run", () => {
  const store = createGameStore(12);
  store.subscribe((state, events) => {
    if (events[0]) events[0].message = "mutated";
  });
  const result = store.send({ type: "END_TURN" });
  result.state.hand.length = 0;
  result.events.length = 0;
  assert.equal(store.getState().hand.length, 5);
  assert(!store.getState().log.some((e) => e.message === "mutated"));
});
