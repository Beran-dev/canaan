import test from "node:test";
import assert from "node:assert/strict";
import { createEngine } from "../../src/domain/v2/index.js";
import { foundationContent } from "../../src/content/v2/foundation.js";
import { locations } from "../../src/domain/v2/zones.js";
import { expireScope } from "../../src/domain/v2/modifiers.js";
const members = (s) =>
  locations(s)
    .flatMap((l) => l.cards)
    .filter((c) => c.type === "minion");
const allCards = (s) =>
  locations(s, { includeBurned: true }).flatMap((l) => l.cards);
function run(engine, s, command) {
  const result = engine.dispatch(s, command);
  assert.equal(result.error, null);
  return result;
}
function peaceful() {
  const c = structuredClone(foundationContent);
  c.region.main.condition = { type: "total", amount: 999 };
  c.region.encounters = c.region.encounters.map((o) => ({
    ...o,
    condition: { type: "total", amount: 999 },
    threat: null,
  }));
  return c;
}

test("v2 setup is deterministic, serializable and independent from caller content", () => {
  const content = peaceful(),
    e = createEngine({ content });
  content.cards[0].hp = 999;
  const a = e.createRun({ seed: 42 }),
    b = e.createRun({ seed: 42 });
  assert.deepEqual(a, b);
  assert.equal(a.version, 2);
  assert.equal(allCards(a).length, 17);
  assert.equal(a.zones.hand.length, 5);
  assert(!members(a).some((m) => m.hp === 999));
  assert.deepEqual(JSON.parse(JSON.stringify(a)), a);
});
test("invalid assignment, irreversible assignment and insufficient command are atomic", () => {
  const e = createEngine(),
    s = e.createRun({ config: { handSize: 17 } }),
    id = s.zones.hand.find((c) => c.type === "minion").id;
  const before = structuredClone(s);
  assert(
    e.dispatch(s, { type: "ASSIGN", cardId: id, objectiveId: "absent" }).error,
  );
  assert.deepEqual(s, before);
  const next = run(e, s, {
    type: "ASSIGN",
    cardId: id,
    objectiveId: "main",
  }).state;
  assert(
    e.dispatch(next, { type: "ASSIGN", cardId: id, objectiveId: "bridge" })
      .error,
  );
  assert(e.dispatch(next, { type: "RETREAT" }).error);
  next.resources.command = 0;
  const power = next.zones.hand.find((c) => c.type === "power");
  const r = e.dispatch(next, { type: "PLAY_POWER", cardId: power.id });
  assert(r.error);
  assert.strictEqual(r.state, next);
  assert.deepEqual(r.events, []);
});
test("last food is consumed without famine; feeding does not reset escalation", () => {
  const e = createEngine({ content: peaceful() }),
    s = e.createRun({ config: { suppliesStart: 1 } });
  let r = run(e, s, { type: "END_TURN" });
  assert.equal(r.state.resources.supplies, 0);
  assert.equal(r.state.region.famineCount, 0);
  assert(!r.events.some((e) => e.type === "famine"));
  r = run(e, r.state, { type: "END_TURN" });
  assert.equal(r.state.zones.burned.length, 1);
  r.state.resources.supplies = 1;
  r = run(e, r.state, { type: "END_TURN" });
  assert.equal(r.state.region.famineCount, 1);
  r = run(e, r.state, { type: "END_TURN" });
  assert.equal(r.state.zones.burned.length, 3);
  assert.equal(r.state.region.famineCount, 2);
});
test("famine burns 1,2,4 in zone order, spares powers and removes equipment/modifiers", () => {
  const e = createEngine({ content: peaceful() });
  let s = e.createRun({ config: { suppliesStart: 0, handSize: 1 } });
  const first = s.zones.deck.find((c) => c.type === "minion");
  first.equipment = { id: "tool" };
  s.modifiers.push({
    id: "m",
    cardId: first.id,
    domain: "guerre",
    amount: 2,
    duration: "region",
  });
  const rng = s.rng;
  for (const n of [1, 2, 4]) {
    const r = run(e, s, { type: "END_TURN" });
    assert.equal(r.events.filter((e) => e.type === "burned").length, n);
    s = r.state;
  }
  assert.equal(s.zones.burned.length, 7);
  assert.equal(s.zones.burned[0].id, first.id);
  assert.equal(s.zones.burned[0].equipment, undefined);
  assert(!s.modifiers.some((m) => m.cardId === first.id));
  assert(s.zones.burned.every((c) => c.type === "minion"));
  assert.equal(s.rng, rng);
});
test("famine reaches exhausted, hand and engaged members instead of protecting them", () => {
  const e = createEngine({ content: peaceful() }),
    s = e.createRun({ config: { suppliesStart: 0, handSize: 17 } });
  const minions = s.zones.hand.filter((c) => c.type === "minion");
  s.zones.hand = s.zones.hand.filter((c) => c.type === "power");
  s.zones.exhausted = [minions[0]];
  minions[0].status = "exhausted";
  s.zones.hand.push(minions[1]);
  s.objectives[0].attached = minions.slice(2);
  s.region.famineCount = 2;
  const r = run(e, s, { type: "END_TURN" });
  assert.deepEqual(
    r.state.zones.burned.map((c) => c.id),
    minions.slice(0, 4).map((c) => c.id),
  );
});
test("disappearance wins over later turn effects; terminal commands rejected", () => {
  const e = createEngine({ content: peaceful() }),
    s = e.createRun({ config: { suppliesStart: 0 } });
  s.region.famineCount = 10;
  const r = run(e, s, { type: "END_TURN" });
  assert.equal(r.state.phase, "lost");
  assert.equal(r.state.defeatReason, "disappeared");
  assert.equal(r.state.turn, 1);
  assert.equal(r.state.pendingEffects.length, 0);
  assert(e.dispatch(r.state, { type: "END_TURN" }).error);
});
test("targeted region buffs do not affect other objectives and exhaust their power", () => {
  const e = createEngine(),
    s = e.createRun({ config: { handSize: 17 } });
  let state = s;
  for (const [id, obj] of [
    ["m1", "main"],
    ["m2", "passage"],
  ])
    state = run(e, state, {
      type: "ASSIGN",
      cardId: id,
      objectiveId: obj,
    }).state;
  const r = run(e, state, {
    type: "PLAY_POWER",
    cardId: "p2",
    objectiveId: "passage",
  });
  assert(r.state.modifiers.every((m) => m.cardId === "m2"));
  assert(r.state.zones.exhausted.some((c) => c.id === "p2"));
  assert.equal(r.state.resources.command, 1);
  assert.deepEqual(state.modifiers, []);
  const copy = structuredClone(r.state);
  expireScope(copy, "region");
  assert.equal(copy.modifiers.length, 0);
});
test("main is checked after preparation rewards and avoids hunger and local threats", () => {
  const content = peaceful();
  content.region.encounters[0].condition = { type: "members", min: 0 };
  content.region.encounters[0].rewards = [
    { type: "preparation", tag: "passage" },
  ];
  content.region.main.condition = {
    type: "preparations",
    tags: ["passage"],
    amount: 1,
  };
  const e = createEngine({ content }),
    s = e.createRun({ config: { suppliesStart: 0 } }),
    r = run(e, s, { type: "END_TURN" });
  assert.equal(r.state.phase, "region-complete");
  assert.equal(r.state.region.famineCount, 0);
  assert(!r.events.some((e) => e.type === "famine"));
  assert.equal(r.state.nextCommandBonus, 0);
});
test("new objectives have grace period and ready list is frozen before rewards", () => {
  const content = peaceful();
  content.region.encounters[0].condition = { type: "members", min: 0 };
  content.region.encounters[0].rewards = [{ type: "preparation", tag: "now" }];
  content.region.encounters[1].condition = {
    type: "preparations",
    tags: ["now"],
    amount: 1,
  };
  content.region.encounters.push({
    id: "new",
    kind: "secondary",
    condition: { type: "members", min: 0 },
    rewards: [],
    threat: { type: "damage", amount: 1 },
  });
  const e = createEngine({ content }),
    s = e.createRun(),
    r = run(e, s, { type: "END_TURN" });
  assert.equal(
    r.events.filter((e) => e.type === "objective-completed").length,
    1,
  );
  assert.equal(r.state.objectives.find((o) => o.id === "new").bornTurn, 1);
  assert.equal(
    r.state.objectives.find((o) => o.id === content.region.encounters[1].id)
      .status,
    "active",
  );
});
test("decisions suspend resolution, survive JSON and reject stale or invalid choices", () => {
  const content = peaceful();
  content.region.encounters[0].condition = { type: "members", min: 0 };
  content.region.encounters[0].rewards = [
    {
      type: "choose",
      title: "Gain",
      options: [
        { id: "food", effects: [{ type: "gain-supplies", amount: 2 }] },
        { id: "route", effects: [{ type: "preparation", tag: "passage" }] },
      ],
    },
  ];
  const e = createEngine({ content }),
    start = e.createRun(),
    first = run(e, start, { type: "END_TURN" });
  assert.equal(first.state.phase, "awaiting-choice");
  assert.equal(first.state.turn, 1);
  const saved = JSON.parse(JSON.stringify(first.state));
  assert(e.dispatch(saved, { type: "END_TURN" }).error);
  assert(
    e.dispatch(saved, {
      type: "CHOOSE_DECISION",
      decisionId: "wrong",
      optionId: "food",
    }).error,
  );
  const command = {
      type: "CHOOSE_DECISION",
      decisionId: saved.decision.id,
      optionId: "food",
    },
    last = run(e, saved, command);
  assert.equal(last.state.phase, "playing");
  assert.equal(last.state.turn, 2);
  assert.equal(last.state.resources.supplies, 10);
  assert(e.dispatch(last.state, command).error);
  assert.deepEqual(
    e.replay(start, [{ type: "END_TURN" }, command]),
    last.state,
  );
});
test("new command, condition, effect and limited trigger install without changing core", () => {
  const content = peaceful();
  content.region.encounters[0].condition = {
    type: "supplies-at-least",
    amount: 10,
  };
  const e = createEngine({
    content,
    extensions: {
      commands: {
        GATHER: (ctx) => ctx.prepend([{ type: "custom-supplies", amount: 1 }]),
      },
      effects: {
        "custom-supplies": (ctx, e) => {
          ctx.state.resources.supplies += e.amount;
          ctx.emit("gathered");
        },
      },
      conditions: {
        "supplies-at-least": (s, _o, c) => s.resources.supplies >= c.amount,
      },
      rules: [
        {
          id: "once",
          on: "gathered",
          limit: { scope: "turn", max: 1 },
          effects: [{ type: "gain-supplies", amount: 1 }],
        },
      ],
    },
  });
  let s = e.createRun();
  s = run(e, s, { type: "GATHER" }).state;
  assert.equal(s.resources.supplies, 11);
  s = run(e, s, { type: "GATHER" }).state;
  assert.equal(s.resources.supplies, 12);
  assert(e.evaluate(s, s.objectives[1]));
});
test("unbounded effect chains rollback; programming errors are not concealed", () => {
  const e = createEngine({
    extensions: {
      commands: { LOOP: (ctx) => ctx.prepend([{ type: "loop" }]) },
      effects: { loop: (ctx) => ctx.prepend([{ type: "loop" }]) },
    },
  });
  const s = e.createRun({ config: { effectBudget: 20 } }),
    r = e.dispatch(s, { type: "LOOP" });
  assert(r.error);
  assert.strictEqual(r.state, s);
  assert.deepEqual(r.events, []);
  const bad = createEngine({
    extensions: {
      commands: {
        BUG: () => {
          throw new TypeError("bug");
        },
      },
    },
  });
  assert.throws(
    () => bad.dispatch(bad.createRun(), { type: "BUG" }),
    TypeError,
  );
  assert.throws(
    () => createEngine({ extensions: { effects: { draw() {} } } }),
    /duplicate/,
  );
});
test("event snapshots are independent and never embedded in the journal", () => {
  const e = createEngine({ content: peaceful() }),
    s = e.createRun(),
    r = run(e, s, { type: "END_TURN" });
  assert(r.events.length);
  r.events[0].snapshot.resources.supplies = 999;
  assert.notEqual(r.state.resources.supplies, 999);
  assert(r.state.log.every((e) => !("snapshot" in e)));
});

test("trigger order is stable and extension declarations are copied", () => {
  const rules = ["a", "b"].map((tag) => ({
    id: tag,
    on: "ping",
    effects: [{ type: "preparation", tag }],
  }));
  const e = createEngine({
    extensions: { commands: { PING: (ctx) => ctx.emit("ping") }, rules },
  });
  rules[0].effects[0].tag = "mutated";
  const r = run(e, e.createRun(), { type: "PING" });
  assert.deepEqual(r.state.region.preparations, ["a", "b"]);
});
test("decision resumes share one effect budget instead of resetting it", () => {
  const e = createEngine({
    extensions: {
      commands: { CYCLE: (ctx) => ctx.prepend([{ type: "cycle" }]) },
      effects: {
        cycle: (ctx) =>
          ctx.prepend([
            {
              type: "choose",
              options: [
                { id: "a", effects: [{ type: "cycle" }] },
                { id: "b", effects: [{ type: "cycle" }] },
              ],
            },
          ]),
      },
    },
  });
  let s = run(e, e.createRun({ config: { effectBudget: 7 } }), {
    type: "CYCLE",
  }).state;
  for (let i = 0; i < 2; i++)
    s = run(e, s, {
      type: "CHOOSE_DECISION",
      decisionId: s.decision.id,
      optionId: "a",
    }).state;
  const r = e.dispatch(s, {
    type: "CHOOSE_DECISION",
    decisionId: s.decision.id,
    optionId: "a",
  });
  assert(r.error);
  assert.strictEqual(r.state, s);
  assert.deepEqual(r.events, []);
});
test("ruleset incompatibility is rejected without modifying saved state", () => {
  const a = createEngine({ rulesetId: "a" }),
    b = createEngine({ rulesetId: "b" }),
    s = a.createRun();
  const r = b.dispatch(s, { type: "END_TURN" });
  assert(r.error);
  assert.strictEqual(r.state, s);
  assert.deepEqual(r.events, []);
});

test("a future region/camp command declares its own phase without patching dispatcher", () => {
  const e = createEngine({
    extensions: {
      commands: {
        VISIT_CAMP: {
          phases: ["region-complete"],
          execute(ctx) {
            ctx.state.phase = "camp";
            ctx.emit("camp-entered");
          },
        },
      },
    },
  });
  const s = e.createRun();
  assert(e.dispatch(s, { type: "VISIT_CAMP" }).error);
  s.phase = "region-complete";
  const r = run(e, s, { type: "VISIT_CAMP" });
  assert.equal(r.state.phase, "camp");
  assert.equal(r.events[0].type, "camp-entered");
  assert(e.dispatch(r.state, { type: "END_TURN" }).error);
});
