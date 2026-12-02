import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { JourneySession } from "../../src/application/v2/JourneySession.js";
import { ROUTE_NODES, JOURNEY_REGIONS } from "../../src/content/v2/journey.js";
import { locations, findCard, moveCard } from "../../src/domain/v2/zones.js";
const act = (e, s, c) => {
  const r = e.dispatch(s, c);
  assert.equal(r.error, null);
  return r.state;
};
test("the authored route graph has no dead ends before Canaan and exposes its preparations", () => {
  assert.equal(new Set(ROUTE_NODES.map((n) => n.id)).size, ROUTE_NODES.length);
  for (const node of ROUTE_NODES) {
    const region = JOURNEY_REGIONS[node.id];
    assert(region);
    assert(Object.isFrozen(region.encounters));
    if (node.depth < 4) assert(node.next.length > 0);
    else assert.deepEqual(node.next, []);
    for (const next of node.next)
      assert.equal(
        ROUTE_NODES.find((n) => n.id === next).depth,
        node.depth + 1,
      );
    const d=region.main.dangers;
    const condition = {tags:[d.entry,d.wave?.mainProtection,d.wave?.secondaryProtection,d.wave?.periodProtection,d.growth?.protection].filter(Boolean),amount:1};
    assert.equal(region.main.condition.type,"total");
    const tags = new Set(
      region.encounters
        .flatMap((o) => o.rewards)
        .filter((r) => r.type === "preparation")
        .map((r) => r.tag),
    );
    assert(
      condition.tags.filter((tag) => tags.has(tag)).length >= condition.amount,
    );
  }
});
function campFixture() {
  const e = createRegionEngine({ journey: true }),
    s = e.createRun({ seed: 42, config: { handSize: 17 } });
  moveCard(s, "m1", { zone: "burned" });
  moveCard(s, "m2", { zone: "exhausted" });
  findCard(s, "m2").card.hp = 0;
  const member = findCard(s, "m3").card;
  member.hp = 1;
  member.shield = 1;
  member.equipment = { domain: "guerre", amount: 1 };
  s.modifiers.push(
    {
      id: "equipment",
      source: "equipment",
      cardId: "m3",
      domain: "guerre",
      amount: 1,
      duration: "run",
    },
    {
      id: "boost",
      cardId: "m3",
      domain: "guerre",
      amount: 5,
      duration: "region",
    },
  );
  moveCard(s, "p2", { zone: "exhausted" });
  s.region.famineCount = 3;
  s.resources.supplies = 0;
  s.objectives[0].condition = { type: "total", amount: 0 };
  return { e, s: act(e, s, { type: "END_TURN" }) };
}
test("camp preserves deaths and equipment, recovers exhaustion and expires region boosts", () => {
  const { e, s } = campFixture();
  assert.equal(s.phase, "camp");
  assert.equal(s.resources.supplies, 3);
  assert.equal(s.region.famineCount, 3);
  assert.equal(s.zones.burned[0].id, "m1");
  assert.equal(s.zones.deck.length, 16);
  assert.equal(findCard(s, "m2").card.hp, 1);
  assert.equal(findCard(s, "p2").zone, "deck");
  assert.equal(findCard(s, "m3").card.hp, 1);
  assert.equal(findCard(s, "m3").card.shield, undefined);
  assert(s.modifiers.some((m) => m.id === "equipment"));
  assert(!s.modifiers.some((m) => m.id === "boost"));
  let state = s;
  for (const id of ["m2", "m2", "m2", "m3"])
    state = act(e, state, { type: "CAMP_HEAL", cardId: id });
  assert.equal(state.journey.healingRemaining, 0);
  const bad = e.dispatch(state, { type: "CAMP_HEAL", cardId: "m3" });
  assert(bad.error);
  assert.deepEqual(bad.state, state);
});
test("route entry is irreversible and resets hunger only when the next region begins", () => {
  const { e, s } = campFixture();
  assert(e.dispatch(s, { type: "CHOOSE_ROUTE", regionId: "marsh" }).error);
  let state = act(e, s, { type: "LEAVE_CAMP" });
  assert.equal(state.region.famineCount, 3);
  assert(e.dispatch(state, { type: "CHOOSE_ROUTE", regionId: "canaan" }).error);
  state = act(e, state, { type: "CHOOSE_ROUTE", regionId: "marsh" });
  assert.equal(state.region.famineCount, 0);
  assert.equal(state.region.index, 2);
  assert.equal(state.turn, 1);
  assert.equal(state.region.name, "Marais des exilés");
  assert.equal(state.zones.hand.length, 17 - 1);
  assert.deepEqual(state.journey.path, ["salt-region", "marsh"]);
  assert(e.dispatch(state, { type: "CHOOSE_ROUTE", regionId: "pass" }).error);
  const cards = locations(state, { includeBurned: true }).flatMap(
    (l) => l.cards,
  );
  assert.equal(cards.length, 17);
  assert.equal(new Set(cards.map((c) => c.id)).size, 17);
});
test("a real first-region victory and both travel boundaries survive save/replay", () => {
  const reference = JSON.parse(
    fs.readFileSync(
      new URL("../fixtures/v2-objectives-journeys.json", import.meta.url),
    ),
  )[0];
  const session = new JourneySession(reference.save.options);
  for (const c of reference.firstCamp) assert.equal(session.send(c).error, null);
  assert.equal(session.getState().phase, "camp");
  const restore = () => {
    const b = new JourneySession();
    b.restore(JSON.parse(JSON.stringify(session.exportSave())));
    assert.deepEqual(b.getState(), session.getState());
  };
  restore();
  assert.equal(session.send({ type: "LEAVE_CAMP" }).error, null);
  restore();
  assert.equal(
    session.send({ type: "CHOOSE_ROUTE", regionId: "pass" }).error,
    null,
  );
  restore();
  assert.equal(session.getState().region.id, "pass");
});
test("branches converge on Canaan and victory occurs only after its main objective", () => {
  for (const branch of ["marsh", "pass"]) {
    const { e, s } = campFixture();
    let state = s;
    for (const destination of [
      branch,
      branch === "marsh" ? "oasis" : "ruins",
      "highlands",
      "canaan",
    ]) {
      state = act(e, state, { type: "LEAVE_CAMP" });
      state = act(e, state, { type: "CHOOSE_ROUTE", regionId: destination });
      assert.equal(state.phase, "playing");
      state.objectives[0].condition = { type: "total", amount: 0 };
      state = act(e, state, { type: "END_TURN" });
    }
    assert.equal(state.phase, "won");
    assert.equal(state.region.index, 5);
    assert.deepEqual(state.journey.path, [
      "salt-region",
      branch,
      branch === "marsh" ? "oasis" : "ruins",
      "highlands",
      "canaan",
    ]);
    assert(e.dispatch(state, { type: "END_TURN" }).error);
  }
});
test("recorded full expeditions reach Canaan through both branches without fixture shortcuts", () => {
  const references = JSON.parse(
    fs.readFileSync(new URL("../fixtures/v2-objectives-journeys.json", import.meta.url)),
  );
  for (const reference of references) {
    const session = new JourneySession();
    session.restore(reference.save);
    const s = session.getState();
    assert.equal(s.phase, "won");
    assert.equal(s.journey.totalTurns, reference.turns);
    assert.deepEqual(s.journey.path, [
      "salt-region",
      reference.branch,
      reference.route.split("/")[1],
      "highlands",
      "canaan",
    ]);
  }
});

test("every route has exactly five stages and both middle regions are reachable", () => {
  const paths = [];
  function visit(id, path) {
    const node = ROUTE_NODES.find((n) => n.id === id);
    const next = [...path, id];
    if (!node.next.length) paths.push(next);
    else node.next.forEach((n) => visit(n, next));
  }
  visit("salt-region", []);
  assert.equal(paths.length, 4);
  for (const path of paths) {
    assert.equal(path.length, 5);
    assert.equal(path.at(-1), "canaan");
    assert.equal(path[3], "highlands");
  }
  assert(paths.some((p) => p[1] === "marsh" && p[2] === "ruins"));
  assert(paths.some((p) => p[1] === "pass" && p[2] === "oasis"));
});
