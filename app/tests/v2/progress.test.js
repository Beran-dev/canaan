import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { score } from "../../src/ui/v2/presenters.js";
function setup() {
  const engine = createRegionEngine(),
    s = engine.createRun({ seed: 42, config: { handSize: 17 } });
  const card = (id) => s.zones.hand.find((c) => c.id === id);
  return { engine, s, card };
}
test("AND progress cannot substitute surplus Travail for missing Science", () => {
  const { engine, s, card } = setup(),
    o = s.objectives.find((o) => o.id === "bridge");
  o.attached = [card("m9"), card("m10")];
  assert.equal(score(s, o).ratio, 0);
  assert.equal(engine.evaluate(s, o), false);
  assert.match(score(s, o).text, /Travail 9\/6 ET Science 0\/4/);
  o.attached.push(card("m8"));
  assert.equal(score(s, o).value, 50);
  assert.equal(engine.evaluate(s, o), false);
  o.attached.push(card("m12"));
  assert.equal(score(s, o).ratio, 1);
  assert.equal(engine.evaluate(s, o), true);
});
test("main tracks distinct required preparations as well as influence", () => {
  const { s, card } = setup(),
    o = s.objectives.find((o) => o.id === "main");
  o.attached = [card("m3"), card("m6"), card("m10"), card("m7")];
  assert.equal(score(s, o).ratio, 0);
  s.region.preparations = ["passage", "passage", "unrelated"];
  assert.equal(score(s, o).value, 50);
  assert.match(score(s, o).text, /Préparatifs 1\/2/);
  s.region.preparations.push("ouvrage");
  assert.equal(score(s, o).ratio, 1);
});
test("OR progress accepts either Science or the actual payment, never available supplies", () => {
  const { engine, s, card } = setup(),
    o = {
      ...s.region.remaining.find((o) => o.id === "altar"),
      attached: [card("m5")],
      status: "active",
    };
  assert.equal(score(s, o).value, 60);
  assert.equal(engine.evaluate(s, o), false);
  o.paid = true;
  assert.equal(score(s, o).ratio, 1);
  assert.equal(engine.evaluate(s, o), true);
  o.paid = false;
  o.attached.push(card("m8"));
  assert.equal(score(s, o).ratio, 1);
  assert.equal(engine.evaluate(s, o), true);
});
test("additional participants never invalidate a ready playable objective", () => {
  const { engine, s, card } = setup(),
    o = s.objectives.find((o) => o.id === "stelae");
  o.attached = [card("m5"), card("m6")];
  assert.equal(score(s, o).ratio, 1);
  o.attached.push(card("m7"));
  assert.equal(engine.evaluate(s, o), true);
  assert.equal(score(s, o).ratio, 1);
  assert.doesNotMatch(score(s, o).text, /trop de membres|1–2/);
});

test("hold and escort progress include time and health without mutating state", () => {
  const { s, card } = setup(),
    quarry = {
      ...s.region.remaining.find((o) => o.id === "quarry"),
      attached: [card("m10")],
      holdCount: 1,
    };
  const before = structuredClone(s);
  assert.equal(score(s, quarry).value, 50);
  quarry.holdCount = 2;
  assert.equal(score(s, quarry).ratio, 1);
  const escort = {
    ...s.region.remaining.find((o) => o.id === "escort"),
    attached: [card("m1"), card("m4"), card("m5")],
  };
  assert.equal(score(s, escort).value, 85);
  assert.match(score(s, escort).text, /Membres 3\/3 ET PV 6\/7/);
  assert.deepEqual(s, before);
});
test("nested alternatives retain grouping and cannot bypass another AND criterion", () => {
  const { s, card } = setup(),
    o = {
      attached: [card("m3")],
      condition: {
        type: "all",
        rules: [
          { type: "domain", domain: "guerre", amount: 4 },
          {
            type: "any",
            rules: [
              { type: "domain", domain: "science", amount: 2 },
              { type: "paid" },
            ],
          },
        ],
      },
    };
  assert.equal(score(s, o).ratio, 0);
  assert.match(score(s, o).text, /ET \(Science 0\/2 OU Offrande/);
  o.paid = true;
  assert.equal(score(s, o).ratio, 1);
});
import { JOURNEY_REGIONS } from "../../src/content/v2/journey.js";
import { saltRegion } from "../../src/content/v2/salt-region.js";
import { foundationContent } from "../../src/content/v2/foundation.js";
import { moveCard } from "../../src/domain/v2/zones.js";
test("all authored regions have no maximum participant conditions", () => {
  function check(c) {
    if (c.type === "members") assert.equal(c.max, undefined);
    for (const r of c.rules ?? []) check(r);
    if (c.rule) check(c.rule);
  }
  for (const region of [
    foundationContent.region,
    saltRegion.region,
    ...Object.values(JOURNEY_REGIONS),
  ]) {
    for (const o of [region.main, ...region.encounters]) check(o.condition);
  }
});
test("a third participant cannot produce a false deadlock on the stelae", () => {
  const e = createRegionEngine(),
    s = e.createRun({ seed: 42, config: { handSize: 17 } });
  s.objectives[0].condition = { type: "total", amount: 999 };
  moveCard(s, "m5", { objectiveId: "stelae" });
  moveCard(s, "m6", { objectiveId: "stelae" });
  for (const c of [...s.zones.hand])
    if (c.type === "minion" && c.id !== "m7")
      moveCard(s, c.id, { objectiveId: "main" });
  const r = e.dispatch(s, {
    type: "ASSIGN",
    cardId: "m7",
    objectiveId: "stelae",
  });
  assert.equal(r.error, null);
  assert.equal(r.state.phase, "playing");
  assert(
    e.evaluate(
      r.state,
      r.state.objectives.find((o) => o.id === "stelae"),
    ),
  );
});
