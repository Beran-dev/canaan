import test from "node:test";
import assert from "node:assert/strict";
import { createCampaignEngine } from "../../src/application/v2/createCampaignEngine.js";
import { CampaignSession } from "../../src/application/v2/CampaignSession.js";
import { CAMPAIGN_CHAPTERS, CAMPAIGN_CONFRONTATIONS } from "../../src/content/v2/campaign.js";
import { allMembers, moveCard, findCard, assertUniqueCards } from "../../src/domain/v2/zones.js";

const engine = createCampaignEngine({ captureSnapshots: false });
const fresh = () => engine.createRun({ seed: 42, difficulty: "normal", heroId: "hador" });
const member = (s, id) => findCard(s, id).card;
function send(s, c) { const r = engine.dispatch(s, c); assert.equal(r.error, null); assertUniqueCards(r.state); return r.state; }
function choose(s, id) { return send(s, { type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: id }); }
function victory(s) {
  const main = s.objectives[0];
  main.condition.amount = 1;
  moveCard(s, "m10", { objectiveId: main.id });
  s = send(s, { type: "END_TURN" });
  while (s.decision) s = choose(s, s.decision.options.find(o => o.id === "preserve-digue")?.id ?? s.decision.options[0].id);
  return s;
}
function next(s) { s = send(s, { type: "CAMP_ACTIVITY", activity: "forage" }); return send(s, { type: "LEAVE_CAMP" }); }
function tazir() { return next(victory(next(victory(fresh())))); }

test("Sarel leads to a second halt and Tazir with the same caravan and hero", () => {
  let s = fresh(); member(s, "m3").xp = 3;
  s = victory(s); s = next(s); s = victory(s);
  assert.equal(s.phase, "camp");
  assert.deepEqual(s.campaign.completed, ["canaan-siege", "sarel-flight"]);
  const before = allMembers(s).map(c => c.id).sort();
  s = next(s);
  assert.equal(s.region.id, "tazir-refuge");
  assert.equal(s.region.index, 3); assert.equal(s.zones.hand.length, 5);
  assert.equal(s.campaign.heroes.id, "hador"); assert.equal(member(s, "m3").xp, 3);
  assert.deepEqual(allMembers(s).map(c => c.id).sort(), before);
  assert.equal(s.objectives.filter(o => o.kind === "secondary").length, 4);
  assert.equal(s.objectives.filter(o => o.kind === "antagonist").length, 1);
  assert.equal(s.campaign.checkpoint.region.id, "tazir-refuge");
  assert.equal(CAMPAIGN_CHAPTERS.length, 3);
});

test("canal stops further main growth without erasing already acquired increases", () => {
  let s = tazir();
  s = send(s, { type: "END_TURN" }); s = send(s, { type: "END_TURN" });
  const main = s.objectives[0], previous = main.condition.amount;
  assert.equal(main.growth, 2);
  moveCard(s, "m10", { objectiveId: "silted-canal" }); moveCard(s, "m9", { objectiveId: "silted-canal" });
  s = send(s, { type: "END_TURN" });
  assert.equal(s.region.preparations.includes("canal"), true);
  assert.equal(s.objectives[0].condition.amount, previous);
  assert.equal(s.campaign.facts["canal-degage"], true);
  const unprepared = tazir();
  let grown = unprepared;
  for (let i = 0; i < 6; i++) grown = send(grown, { type: "END_TURN" });
  assert.equal(grown.objectives[0].growth, 4);
});

test("Tazir success presents meaningful depot/care choices and no free blessing", () => {
  let s = tazir();
  s.objectives[0].condition.amount = 1;
  member(s, "m10").hp = 2; moveCard(s, "m10", { objectiveId: "refuge-water" });
  s.resources.supplies = 5;
  s = send(s, { type: "END_TURN" });
  assert.equal(s.phase, "awaiting-choice");
  assert.equal(s.decision.options.length, 2);
  const stocked = choose(s, "share-depots");
  assert.equal(stocked.phase, "camp");
  assert.equal(stocked.resources.supplies, 8);
  assert.equal(stocked.campaign.facts["depots-partages"], true);
  let cared = choose(s, "support-distributors");
  assert.equal(cared.resources.supplies, 3);
  assert.equal(cared.decision.options.some(o => o.cardId === "m10"), true);
  assert.equal(cared.decision.options.some(o => o.cardId === "m2"), false);
  cared = choose(cared, "m10"); cared = choose(cared, "m10");
  assert.equal(cared.phase, "camp");
  assert.equal(member(cared, "m10").hp, 4);
  assert.equal(cared.campaign.blessings.length, 0);
  assert.deepEqual(cared.campaign.completed, CAMPAIGN_CHAPTERS);
  assert.deepEqual(cared.campaign.confrontations, []);
  assert.equal(new Set(CAMPAIGN_CONFRONTATIONS.map(c => c.id)).size, 5);
  assert.ok(engine.dispatch(cared, { type: "LEAVE_CAMP" }).error);
});

test("Prévôt neutralization removes its next hit and does not replace a secondary", () => {
  let s = tazir();
  for (const id of ["m3", "m5", "m6"]) moveCard(s, id, { objectiveId: "tazir-provost" });
  moveCard(s, "m10", { objectiveId: "refuge-water" });
  s = send(s, { type: "END_TURN" });
  while (s.decision) s = send(s, { type: "SKIP_REWARD", decisionId: s.decision.id });
  assert.equal(s.objectives[1].status, "completed");
  assert.equal(member(s, "m10").hp, 4);
  assert.equal(s.campaign.facts["prevot-neutralise"], true);
  assert.equal(s.objectives.filter(o => o.kind === "secondary").length, 4);
});

test("Tazir retry restores its own chapter checkpoint and earlier facts, not Canaan", () => {
  let s = tazir();
  const before = structuredClone(s.campaign.checkpoint);
  moveCard(s, "m2", { objectiveId: "refuge-water" }); member(s, "m2").hp = 1;
  s = send(s, { type: "HERO_ACTIVE" });
  assert.equal(s.phase, "lost");
  s = send(s, { type: "RETRY_CHAPTER" });
  assert.equal(s.region.id, "tazir-refuge");
  assert.deepEqual(s.zones, before.zones);
  assert.deepEqual(s.campaign.facts, before.campaign.facts);
  assert.equal(s.rng, before.rng);
});

test("two-chapter hero saves are rejected atomically with no silent extension", () => {
  const session = new CampaignSession(); const before = session.getState();
  assert.throws(() => session.restore({ ...session.exportSave(), rulesetId: "campaign.2-heroes-dev" }));
  assert.deepEqual(session.getState(), before);
});

test("a sole automatic supply gain needs no acknowledgement and cannot be repeated", () => {
  let s = tazir();
  s.objectives[0].condition.amount = 1;
  moveCard(s, "m10", { objectiveId: "refuge-water" });
  s.resources.supplies = 1;
  s = send(s, { type: "END_TURN" });
  assert.equal(s.phase, "camp");
  assert.equal(s.decision, null);
  assert.equal(s.resources.supplies, 4);
  assert.equal(s.campaign.facts["depots-partages"], true);
  assert.ok(engine.dispatch(s, { type: "END_TURN" }).error);
});
