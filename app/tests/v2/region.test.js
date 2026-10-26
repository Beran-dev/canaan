import { findCard } from "../../src/domain/v2/zones.js";
import fs from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
function send(e, s, c) {
  const r = e.dispatch(s, c);
  assert.equal(r.error, null);
  return r;
}
function attach(s, id, objectiveId) {
  const c = s.zones.hand.find((c) => c.id === id);
  assert(c);
  s.zones.hand.splice(s.zones.hand.indexOf(c), 1);
  s.objectives.find((o) => o.id === objectiveId).attached.push(c);
}
function fixture() {
  const e = createRegionEngine(),
    s = e.createRun({ seed: 42, config: { handSize: 17 } });
  return { e, s };
}

test("salt region has eight finite encounters and targeted starter talents", () => {
  const { s } = fixture();
  assert.equal(s.objectives.length, 5);
  assert.equal(s.region.remaining.length, 4);
  assert.equal(s.banner, "builders");
  assert(s.modifiers.some((m) => m.objectiveTag === "ouvrage"));
});
test("quarry holds for two turns and wounds only after the first", () => {
  const { e, s } = fixture();
  const quarry = s.region.remaining.shift();
  s.objectives[1] = { ...quarry, attached: [], status: "active", bornTurn: 0 };
  assert.equal(quarry.id, "quarry");
  attach(s, "m10", "quarry");
  let r = send(e, s, { type: "END_TURN" });
  assert.equal(r.state.objectives[1].holdCount, 1);
  assert.equal(r.state.objectives[1].attached[0].hp, 3);
  r = send(e, r.state, { type: "END_TURN" });
  assert(r.state.region.preparations.includes("ouvrage"));
  assert.equal(r.state.phase, "playing");
  assert.equal(findCard(r.state, "m10").card.equipment.domain, "travail");
});
test("artisan bonus applies to an ouvrage domain, not total influence or other places", () => {
  const { e, s } = fixture();
  attach(s, "m9", "bridge");
  const o = s.objectives.find((o) => o.id === "bridge");
  assert(
    e.evaluate(s, {
      ...o,
      condition: { type: "domain", domain: "travail", amount: 5 },
    }),
  );
  assert.equal(
    e.evaluate(s, { ...o, condition: { type: "total", amount: 5 } }),
    false,
  );
  assert.equal(
    e.evaluate(s, {
      ...o,
      tags: [],
      condition: { type: "domain", domain: "travail", amount: 5 },
    }),
    false,
  );
});
test("altar payment is explicit, atomic and not charged twice", () => {
  const { e, s } = fixture();
  s.objectives[1] = {
    ...s.region.remaining.at(-1),
    attached: [],
    status: "active",
    bornTurn: 0,
  };
  const r = send(e, s, { type: "PAY_OBJECTIVE", objectiveId: "altar" });
  assert.equal(r.state.resources.supplies, 5);
  assert(e.evaluate(r.state, r.state.objectives[1]));
  assert(
    e.dispatch(r.state, { type: "PAY_OBJECTIVE", objectiveId: "altar" }).error,
  );
});
test("stelae escalation starts after two occupied turns and is capped", () => {
  const { e, s } = fixture();
  attach(s, "m12", "stelae");
  let state = s;
  for (let i = 0; i < 4; i++)
    state = send(e, state, { type: "END_TURN" }).state;
  const o = state.objectives.find((o) => o.id === "stelae");
  assert.equal(o.thresholdIncreases, 2);
  assert.equal(o.condition.rules[0].amount, 9);
});
test("watchers prevent a science wound once", () => {
  const { e, s } = fixture();
  s.banner = "watchers";
  attach(s, "m5", "stelae");
  s.objectives.find((o) => o.id === "stelae").threat = {
    type: "damage",
    amount: 1,
  };
  const r = send(e, s, { type: "END_TURN" });
  assert.equal(
    r.state.objectives.find((o) => o.id === "stelae").attached[0].hp,
    2,
  );
  assert(r.events.some((e) => e.type === "protected"));
});
test("known all-on-main deadlock is terminal, without guessing while a minion is free", () => {
  const { e, s } = fixture();
  const minions = s.zones.hand.filter((c) => c.type === "minion");
  for (const c of minions.slice(0, -1)) attach(s, c.id, "main");
  assert.equal(s.phase, "playing");
  const r = send(e, s, {
    type: "ASSIGN",
    cardId: minions.at(-1).id,
    objectiveId: "main",
  });
  assert.equal(r.state.phase, "lost");
  assert.equal(r.state.defeatReason, "blocked");
});

test("guardian intercepts a wound on the same objective", () => {
  const { e, s } = fixture();
  attach(s, "m1", "passage");
  attach(s, "m2", "passage");
  const r = send(e, s, { type: "END_TURN" });
  const o = r.state.objectives.find((o) => o.id === "passage");
  assert.equal(o.attached.find((c) => c.id === "m1").hp, 1);
  assert.equal(o.attached.find((c) => c.id === "m2").hp, 4);
  assert(r.events.some((e) => e.type === "intercepted"));
});
test("source bonus expires without removing its base food", () => {
  const { e, s } = fixture();
  s.objectives[1] = {
    ...s.region.remaining.find((o) => o.id === "spring"),
    attached: [],
    status: "active",
    bornTurn: 0,
  };
  attach(s, "m3", "spring");
  attach(s, "m10", "spring");
  s.turn = 6;
  const r = send(e, s, { type: "END_TURN" });
  assert.equal(r.state.resources.supplies, 8);
});
test("equipping replaces the old equipment and never stacks its modifier", () => {
  const { e, s } = fixture();
  s.zones.hand.find((c) => c.id === "m1").equipment = {
    domain: "travail",
    amount: 1,
  };
  s.modifiers.push({
    id: "old-tool",
    source: "equipment",
    cardId: "m1",
    domain: "travail",
    amount: 1,
    duration: "run",
  });
  attach(s, "m3", "passage");
  attach(s, "m1", "passage");
  let r = send(e, s, { type: "END_TURN" });
  assert.equal(r.state.phase, "awaiting-choice");
  const option = r.state.decision.options.find((o) => o.id === "m1");
  r = send(e, r.state, {
    type: "CHOOSE_DECISION",
    decisionId: r.state.decision.id,
    optionId: option.id,
  });
  assert.equal(
    r.state.modifiers.filter(
      (m) => m.source === "equipment" && m.cardId === "m1",
    ).length,
    1,
  );
  assert.equal(findCard(r.state, "m1").card.equipment.domain, "guerre");
});

test("success preview includes the next hold tick without revealing hunger or mutating the run", () => {
  const { e, s } = fixture();
  const quarry = s.region.remaining.shift();
  s.objectives[1] = {
    ...quarry,
    attached: [],
    status: "active",
    bornTurn: 0,
    holdCount: 1,
  };
  attach(s, "m10", "quarry");
  s.resources.supplies = 0;
  const before = structuredClone(s),
    ready = e.getReadyObjectives(s);
  assert(ready.some((o) => o.id === "quarry"));
  assert.deepEqual(s, before);
  assert(ready.every((o) => Object.keys(o).sort().join(",") === "id,title"));
});

test("the former two-turn opening no longer bypasses coordination", () => {
  const e = createRegionEngine();
  let s = e.createRun({ seed: 42 });
  for (const [cardId, objectiveId] of [
    ["m1", "main"],
    ["m5", "bridge"],
    ["m9", "bridge"],
  ])
    s = send(e, s, { type: "ASSIGN", cardId, objectiveId }).state;
  s = send(e, s, {
    type: "PLAY_POWER",
    cardId: "p2",
    objectiveId: "main",
  }).state;
  s = send(e, s, { type: "END_TURN" }).state;
  assert.equal(s.phase, "playing");
  assert.equal(s.turn, 2);
  assert.deepEqual(s.region.preparations, []);
  assert.equal(
    e.evaluate(
      s,
      s.objectives.find((o) => o.id === "bridge"),
    ),
    false,
  );
});
test("documented expeditions reach the exit with each caravan on seed 42", () => {
  const references = JSON.parse(
    fs.readFileSync(
      new URL("../fixtures/v2-expeditions.json", import.meta.url),
    ),
  );
  for (const reference of references) {
    const e = createRegionEngine();
    let s = e.createRun(reference.options);
    for (const command of reference.commands) s = send(e, s, command).state;
    assert.equal(s.phase, "region-complete", reference.options.banner);
    assert.equal(s.turn, reference.turns);
    assert(s.region.preparations.length >= 2);
  }
});

test("conquerors recover a chosen wounded victor only once per region", () => {
  const e = createRegionEngine(),
    s = e.createRun({
      seed: 42,
      banner: "conquerors",
      config: { handSize: 17 },
    });
  attach(s, "m3", "passage");
  attach(s, "m1", "passage");
  s.objectives
    .find((o) => o.id === "passage")
    .attached.find((c) => c.id === "m1").hp = 1;
  let r = send(e, s, { type: "END_TURN" });
  r = send(e, r.state, {
    type: "CHOOSE_DECISION",
    decisionId: r.state.decision.id,
    optionId: "m3",
  });
  assert.match(r.state.decision.title, /Conquérants/);
  assert.deepEqual(r.state.decision.options.map((o) => o.id).sort(), [
    "m1",
    "m3",
  ]);
  r = send(e, r.state, {
    type: "CHOOSE_DECISION",
    decisionId: r.state.decision.id,
    optionId: "m1",
  });
  assert.equal(r.state.zones.hand.find((c) => c.id === "m1").hp, 1);
  assert(r.events.some((e) => e.type === "recall"));
  assert(!s.zones.hand.some((c) => c.id === "m1"));
  const o = r.state.objectives.find((o) => o.id === "bridge");
  o.condition = { type: "domain", domain: "guerre", amount: 1 };
  o.rewards = [];
  attach(r.state, "m1", "bridge");
  r = send(e, r.state, { type: "END_TURN" });
  assert.equal(r.state.decision, null);
  assert(!r.events.some((e) => e.type === "recall"));
});
test("conquerors automatically recover a lone victor, only for Guerre", () => {
  for (const domain of ["guerre", "travail"]) {
    const e = createRegionEngine(),
      s = e.createRun({
        seed: 42,
        banner: "conquerors",
        config: { handSize: 17 },
      });
    const o = s.objectives.find((o) => o.id === "passage");
    o.condition = { type: "domain", domain, amount: 1 };
    o.rewards = [];
    attach(s, "m3", "passage");
    const r = send(e, s, { type: "END_TURN" });
    assert.equal(r.state.decision, null);
    assert.equal(
      r.events.some((e) => e.type === "recall"),
      domain === "guerre",
    );
  }
});
