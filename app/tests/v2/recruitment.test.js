import fs from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { JourneySession } from "../../src/application/v2/JourneySession.js";
import {
  findCard,
  moveCard,
  allMembers,
  locations,
} from "../../src/domain/v2/zones.js";
import { choiceCard, hasCardChoices } from "../../src/ui/v2/CardChoices.js";
import { JOURNEY_REGIONS } from "../../src/content/v2/journey.js";
function fixture(double = false) {
  const e = createRegionEngine({ journey: true }),
    s = e.createRun({ seed: 42 });
  s.objectives[0].condition = { type: "total", amount: 999 };
  delete s.objectives[0].threat;
  const i = s.region.remaining.findIndex((o) => o.id === "escort"),
    [escort] = s.region.remaining.splice(i, 1);
  s.objectives[1] = { ...escort, attached: [], status: "active", bornTurn: 0 };
  s.objectives[1].rewards=[{type:"recruit-offer"}];
  if (double)
    s.objectives[1].rewards = [
      { type: "recruit-offer" },
      { type: "recruit-offer" },
    ];
  for (const id of ["m2", "m3", "m9"])
    moveCard(s, id, { objectiveId: "escort" });
  const r = e.dispatch(s, { type: "END_TURN" });
  assert.equal(r.error, null);
  assert(r.state.decision.options.every((o) => o.cardPreview));
  return { e, s: r.state };
}
const choose = (e, s) =>
  e.dispatch(s, {
    type: "CHOOSE_DECISION",
    decisionId: s.decision.id,
    optionId: s.decision.options[0].id,
  });
test("refuge recruitment offers three visible previews including its tactical recruit, not owned cards", () => {
  const { s } = fixture();
  assert.equal(s.cardCount, 17);
  assert.equal(s.decision.options.length, 3);
  assert(s.decision.canSkip);
  assert(hasCardChoices(s, s.decision));
  for (const o of s.decision.options) {
    const c = choiceCard(s, o);
    assert(c.hp > 0);
    assert(!findCard(s, c.id));
  }
  for (const region of Object.values(JOURNEY_REGIONS).filter(r=>["salt-region","pass","ruins","canaan","oasis"].includes(r.id)))
    assert(
      region.encounters
        .find((o) => o.id === "escort")
        .rewards.some((e) => e.type === "recruit-offer"),
    );
});
test("recruit creates one healthy member in discard and stale choices are atomic", () => {
  const { e, s } = fixture(),
    r = choose(e, s);
  assert.equal(r.error, null);
  assert.equal(r.state.cardCount, 18);
  const card = allMembers(r.state).find((c) => c.id.startsWith("recruit-"));
  assert(card);
  assert.equal(card.hp, card.maxHp);
  assert.equal(findCard(r.state, card.id).zone, "discard");
  const rejected = e.dispatch(r.state, {
    type: "CHOOSE_DECISION",
    decisionId: s.decision.id,
    optionId: s.decision.options[0].id,
  });
  assert(rejected.error);
  assert.deepEqual(rejected.state, r.state);
  assert.equal(
    locations(r.state, { includeBurned: true }).flatMap((l) => l.cards).length,
    18,
  );
});
test("ignoring recruitment adds no card and continues resolution", () => {
  const { e, s } = fixture();
  const r = e.dispatch(s, { type: "SKIP_REWARD", decisionId: s.decision.id });
  assert.equal(r.error, null);
  assert.equal(r.state.cardCount, 17);
  assert(!allMembers(r.state).some((c) => c.id.startsWith("recruit-")));
  assert.equal(r.state.phase, "playing");
});
test("two selections of the same definition create independent unique instances", () => {
  let { e, s } = fixture(true);
  let r = choose(e, s);
  assert.equal(r.error, null);
  assert(r.state.decision);
  r = choose(e, r.state);
  assert.equal(r.error, null);
  const cards = allMembers(r.state).filter((c) => c.id.startsWith("recruit-"));
  assert.equal(cards.length, 2);
  assert.notEqual(cards[0].id, cards[1].id);
  assert.equal(cards[0].definitionId, cards[1].definitionId);
  assert.equal(r.state.cardCount, 19);
  cards[0].domains.travail = 99;
  assert.notEqual(cards[1].domains.travail, 99);
});
test("a recruit survives camp and can die permanently from famine", () => {
  let { e, s } = fixture();
  s = choose(e, s).state;
  const id = allMembers(s).find((c) => c.id.startsWith("recruit-")).id;
  const camp = structuredClone(s);
  camp.objectives[0].condition = { type: "total", amount: 0 };
  let r = e.dispatch(camp, { type: "END_TURN" });
  assert.equal(r.error, null);
  assert.equal(r.state.phase, "camp");
  assert.equal(findCard(r.state, id).zone, "deck");
  assert.equal(r.state.cardCount, 18);
  for (const card of allMembers(s))
    if (card.id !== id) moveCard(s, card.id, { zone: "burned" });
  s.resources.supplies = 0;
  r = e.dispatch(s, { type: "END_TURN" });
  assert.equal(r.error, null);
  assert(r.state.zones.burned.some((c) => c.id === id));
  assert.equal(r.state.phase, "lost");
  assert.equal(r.state.cardCount, 18);
});
test("pending recruitment and the new member are reproduced by save and replay", () => {
  const ref = JSON.parse(
    fs.readFileSync(new URL("../fixtures/v2-objectives-journeys.json", import.meta.url)),
  )[0];
  const session = new JourneySession(ref.save.options);
  for (const c of ref.save.commands) {
    assert.equal(session.send(c).error, null);
    if (session.getState().decision?.options.some((o) => o.cardPreview?.type === "minion")) break;
  }
  const s = session.getState();
  assert(s.decision.options.every((o) => o.cardPreview));
  const reload = () => {
    const b = new JourneySession();
    b.restore(JSON.parse(JSON.stringify(session.exportSave())));
    assert.deepEqual(b.getState(), session.getState());
  };
  reload();
  assert.equal(
    session.send({
      type: "CHOOSE_DECISION",
      decisionId: s.decision.id,
      optionId: s.decision.options[0].id,
    }).error,
    null,
  );
  assert.equal(session.getState().cardCount, s.cardCount + 1);
  reload();
});

test("a recruitment choice rejects a member not present in the offer", () => {
  const { e, s } = fixture();
  const r = e.dispatch(s, {
    type: "CHOOSE_DECISION",
    decisionId: s.decision.id,
    optionId: "m1",
  });
  assert(r.error);
  assert.deepEqual(r.state, s);
  assert.equal(r.state.cardCount, 17);
});
