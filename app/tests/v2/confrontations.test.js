import test from "node:test";
import assert from "node:assert/strict";
import { createCampaignEngine } from "../../src/application/v2/createCampaignEngine.js";
import { CampaignSession } from "../../src/application/v2/CampaignSession.js";
import { CAMPAIGN_CONFRONTATIONS, CAMPAIGN_CHAPTERS, CAMPAIGN_REGIONS, availableConfrontations } from "../../src/content/v2/campaign.js";
import { allMembers, findCard, moveCard, assertUniqueCards } from "../../src/domain/v2/zones.js";
const engine = createCampaignEngine({ captureSnapshots: false });
const fresh = () => engine.createRun({ seed: 42, difficulty: "normal", heroId: "hador" });
const card = (s, id) => findCard(s, id).card;
function send(s, c) { const r = engine.dispatch(s, c); assert.equal(r.error, null); assertUniqueCards(r.state); return r.state; }
function settle(s, recruit = false) {
  for (let i = 0; s.decision && i < 40; i++) {
    const d = s.decision;
    if (d.canSkip && !(recruit && d.title.includes("artisan volontaire"))) s = send(s, { type: "SKIP_REWARD", decisionId: d.id });
    else s = send(s, { type: "CHOOSE_DECISION", decisionId: d.id, optionId: d.options.find(o => o.id === "preserve-digue")?.id ?? d.options[0].id });
  }
  assert.equal(s.decision, null); return s;
}
function syntheticWin(s, recruit = false) {
  s.objectives[0].condition.amount = 1;
  moveCard(s, "m10", { objectiveId: s.objectives[0].id });
  return settle(send(s, { type: "END_TURN" }), recruit);
}
function leave(s) { return send(send(s, { type: "CAMP_ACTIVITY", activity: "forage" }), { type: "LEAVE_CAMP" }); }
function hub() { let s = fresh(); for (let i = 0; i < 3; i++) s = leave(syntheticWin(s)); assert.equal(s.phase, "confrontation-choice"); return s; }
function choose(s, id) { return send(s, { type: "CHOOSE_CONFRONTATION", chapterId: id }); }
function permutations(xs) { return xs.length ? xs.flatMap(x => permutations(xs.filter(y => y !== x)).map(tail => [x, ...tail])) : [[]]; }

test("all 120 confrontation orders are reachable once with the same caravan and without reward prerequisites", () => {
  const start = hub(), ids = CAMPAIGN_CONFRONTATIONS.map(c => c.id), orders = permutations(ids);
  assert.equal(orders.length, 120);
  for (const order of orders) {
    let s = structuredClone(start);
    for (const [index, id] of order.entries()) {
      assert(availableConfrontations(s).some(c => c.id === id));
      s = choose(s, id);
      assert.equal(s.region.id, id);
      assert.equal(s.campaign.checkpoint.region.id, id);
      assert.equal(s.cardCount, 17);
      assert.equal(s.campaign.heroes.id, "hador");
      s = syntheticWin(s);
      assert.equal(s.campaign.confrontations.length, index + 1);
      if (index < order.length - 1) {
        s = leave(s);
        const rejected = engine.dispatch(s, { type: "CHOOSE_CONFRONTATION", chapterId: id });
        assert.ok(rejected.error); assert.deepEqual(rejected.state, s);
      }
    }
    assert.equal(s.phase, "camp");
    assert.deepEqual(s.campaign.confrontations, order);
    assert.deepEqual(s.campaign.completed.slice(0, 3), CAMPAIGN_CHAPTERS);
    for (const key of ["captifs-liberes", "bassin-confie", "alliance-du-col", "sceau-confie", "poursuite-demantelee"]) assert.equal(s.campaign.facts[key], true);
    assert.equal(s.campaign.blessings.length, 0);
  }
});

test("one halt activity before each free choice, invalid destinations and premature choices are atomic", () => {
  const initial = fresh(); assert.ok(engine.dispatch(initial, { type: "CHOOSE_CONFRONTATION", chapterId: "oath-house" }).error);
  const s = hub(); assert.ok(engine.dispatch(s, { type: "CHOOSE_CONFRONTATION", chapterId: "unknown" }).error);
  assert.ok(engine.dispatch(s, { type: "CAMP_ACTIVITY", activity: "train" }).error);
  const chosen = choose(s, "oath-house");
  assert.ok(engine.dispatch(chosen, { type: "CHOOSE_CONFRONTATION", chapterId: "pass-fortress" }).error);
});

test("quarry volunteers are optional new instances, in discard before transition, with dynamic conservation", () => {
  let s = choose(hub(), "quarry-captives");
  s.objectives[0].condition.amount = 1; moveCard(s, "m10", { objectiveId: "quarry-exit" });
  s = send(s, { type: "END_TURN" });
  assert.match(s.decision.title, /artisan volontaire/); assert.equal(s.campaign.facts["captifs-liberes"], true);
  const option = s.decision.options.find(o => o.id === "ruins-mason");
  const result = createCampaignEngine().dispatch(s, { type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: option.id });
  assert.equal(result.error, null);
  const accepted = result.state;
  assert.equal(accepted.cardCount, 18);
  const recruit = allMembers(accepted).find(c => c.definitionId === "ruins-mason");
  assert(result.events.find(e => e.type === "recruited").snapshot.zones.discard.some(c => c.id === recruit.id));
  assert.equal(recruit.rarity, "bronze"); assert.equal(recruit.xp, 0); assert.deepEqual(recruit.equipments, []);
  assert.deepEqual(recruit.origin, { chapter: "quarry-captives", kind: "liberated-volunteer" });
  assert.equal(accepted.campaign.facts["captifs-liberes"], true);
  const rejected = send(s, { type: "SKIP_REWARD", decisionId: s.decision.id });
  assert.equal(rejected.cardCount, 17); assert.equal(rejected.campaign.facts["captifs-liberes"], true);
  const after = choose(leave(accepted), "water-sanctuary");
  assert.equal(after.cardCount, 18); assert(allMembers(after).some(c => c.id === recruit.id));
});

test("the Dépositaire applies capped threshold pressure without any global damage", () => {
  let s = choose(hub(), "oath-house");
  moveCard(s, "m2", { objectiveId: "oath-trust" });
  const hp = card(s, "m2").hp;
  for (let i = 0; i < 4; i++) s = settle(send(s, { type: "END_TURN" }));
  assert.equal(card(s, "m2").hp, hp);
  assert.equal(s.objectives[0].doubtGrowth, 2);
  assert.equal(s.objectives[0].growth, 3);
  assert.equal(s.objectives[0].condition.amount, CAMPAIGN_REGIONS["oath-house"].main.condition.amount + 5);
  for (const id of ["m5", "m6", "m9", "m10"]) moveCard(s, id, { objectiveId: "oath-depositary" });
  s = settle(send(s, { type: "END_TURN" }));
  assert.equal(s.objectives[1].status, "completed");
  assert.equal(s.campaign.facts["depositaire-convaincu"], true);
});

test("Sévra is not reintroduced as commander after her neutralization or death", () => {
  const s = hub(); s.campaign.facts["sevra-neutralisee"] = true;
  assert.equal(choose(s, "pursuer-camp").objectives[1].title, "L’état-major de la poursuite");
  delete s.campaign.facts["sevra-neutralisee"]; s.campaign.facts["sevra-morte"] = true;
  assert.equal(choose(s, "pursuer-camp").objectives[1].title, "L’état-major de la poursuite");
});

test("retry restores the selected confrontation and earlier acquired facts, without granting an extra reward", () => {
  let s = syntheticWin(choose(hub(), "oath-house"));
  s = choose(leave(s), "pass-fortress"); const checkpoint = structuredClone(s.campaign.checkpoint);
  card(s, "m2").hp = 1; moveCard(s, "m2", { objectiveId: "fortress-supply" });
  s = send(s, { type: "HERO_ACTIVE" }); assert.equal(s.phase, "lost");
  s = send(s, { type: "RETRY_CHAPTER" });
  assert.equal(s.region.id, "pass-fortress"); assert.deepEqual(s.campaign.facts, checkpoint.campaign.facts);
  assert.deepEqual(s.campaign.confrontations, ["oath-house"]); assert.deepEqual(s.zones, checkpoint.zones); assert.equal(s.rng, checkpoint.rng);
});

test("previous Tazir endings are rejected without silent conversion to destination choice", () => {
  const session = new CampaignSession(); const before = session.getState();
  assert.throws(() => session.restore({ ...session.exportSave(), rulesetId: "campaign.3-tazir-dev" }));
  assert.deepEqual(session.getState(), before);
});
