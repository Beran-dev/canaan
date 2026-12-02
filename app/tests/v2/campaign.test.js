import test from "node:test";
import assert from "node:assert/strict";
import { createCampaignEngine } from "../../src/application/v2/createCampaignEngine.js";
import { campaignEffects, campaignRewardOverrides } from "../../src/domain/v2/campaign.js";
import { allMembers, moveCard, findCard, assertUniqueCards } from "../../src/domain/v2/zones.js";
import { totalValue, domainValue } from "../../src/domain/v2/modifiers.js";
import { CampaignSession } from "../../src/application/v2/CampaignSession.js";
import { JourneySession } from "../../src/application/v2/JourneySession.js";

const engine = createCampaignEngine({ captureSnapshots: false });
const fresh = () => engine.createRun({ seed: 42, difficulty: "normal", heroId: "eshara" });
function send(state, command) {
  const r = engine.dispatch(state, command);
  assert.equal(r.error, null);
  assertUniqueCards(r.state);
  return r.state;
}
function choose(state, id) { return send(state, { type: "CHOOSE_DECISION", decisionId: state.decision.id, optionId: id ?? state.decision.options[0].id }); }
function settle(state) {
  for (let i = 0; state.decision && i < 40; i++) state = state.decision.canSkip ? send(state, { type: "SKIP_REWARD", decisionId: state.decision.id }) : choose(state);
  assert.equal(state.decision, null);
  return state;
}
function put(state, ids, objectiveId) { for (const id of ids) moveCard(state, id, { objectiveId }); }
// Trusted effects tested with a minimal context; public command tests cover sequencing.
function context(state) {
  return { state, events: [], prepend(effects) { state.pendingEffects.unshift(...structuredClone(effects)); }, emit(type, details) { this.events.push({ type, ...details }); } };
}

test("campaign offers four secondaries and a separate antagonist, without changing quick journey", () => {
  const s = fresh();
  assert.equal(s.objectives.filter(o => o.kind === "secondary").length, 4);
  assert.equal(s.objectives.filter(o => o.kind === "antagonist").length, 1);
  assert.equal(s.campaign.heroes.status, "chosen");
  assert.deepEqual(s.campaign.heroes.cardIds, ["m5"]);
  const quick = new JourneySession().getState();
  assert.equal(quick.campaign, undefined);
  assert.match(quick.rulesetId, /journey\.11/);
  for (const difficulty of ["normal", "hard", "extreme"]) assert.equal(engine.createRun({ seed: 1, difficulty }).campaign.difficulty, difficulty);
  assert.throws(() => engine.createRun({ difficulty: "unknown" }));
});

test("campaign famine wounds and discards 1/2/4 distinct live members, preserves card count and replay", () => {
  let s = fresh();
  s.resources.supplies = 0;
  for (const c of allMembers(s)) c.hp = c.maxHp = 20;
  for (const count of [1, 2, 4]) {
    const r = engine.dispatch(s, { type: "END_TURN" });
    assert.equal(r.error, null);
    assert.equal(r.events.find(e => e.type === "famine").count, count);
    const wounds = r.events.filter(e => e.type === "damage" && e.source === "famine");
    assert.equal(new Set(wounds.map(e => e.cardId)).size, count);
    assert.equal(wounds.every(e => e.before - e.after === 1), true);
    assert.equal(r.state.zones.burned.length, 0);
    assertUniqueCards(r.state);
    assert.deepEqual(engine.dispatch(s, { type: "END_TURN" }).state, r.state);
    s = r.state;
  }
});

test("KO resets XP but keeps rarity and both equipment modifiers", () => {
  let s = fresh();
  const c = findCard(s, "m3").card;
  c.hp = 1; c.rarity = "argent"; c.xp = 23;
  const ctx = context(s);
  campaignRewardOverrides.equip(ctx, { cardId: c.id, eligibleCardIds: [c.id], slot: 0, domain: "science", amount: 2 });
  campaignRewardOverrides.equip(ctx, { cardId: c.id, eligibleCardIds: [c.id], slot: 1, domain: "travail", amount: 1 });
  s.pendingEffects = [];
  put(s, [c.id], "evacuation"); // entry is a real damage source
  s.region.preparations = [];
  // Use an actual assignment from the hand to trigger entry damage.
  moveCard(s, c.id, { zone: "hand" });
  s = send(s, { type: "ASSIGN", cardId: c.id, objectiveId: "evacuation" });
  const after = findCard(s, c.id).card;
  assert.equal(after.hp, 0);
  assert.equal(after.xp, 0);
  assert.equal(after.rarity, "argent");
  assert.equal(after.equipments.length, 2);
  assert.equal(domainValue(s, after, "science"), 2);
});

test("neutralizing antagonist cancels its next global hit and gives XP once", () => {
  let s = fresh();
  s.region.preparations.push("toits");
  put(s, ["m3", "m2", "m1"], "aram-siege");
  put(s, ["m10"], "evacuation");
  s = settle(send(s, { type: "END_TURN" }));
  assert.equal(s.objectives[1].status, "completed");
  assert.equal(findCard(s, "m10").card.hp, 4);
  assert.equal(findCard(s, "m3").card.xp, 1);
  assert.equal(s.campaign.facts["aram-neutralise"], true);
  s = settle(send(s, { type: "END_TURN" }));
  assert.equal(findCard(s, "m3").card.xp, 1);
});

test("main wins before antagonist damage; halt cohort excludes recovered KO and one activity only", () => {
  let s = fresh();
  const ko = findCard(s, "m1").card;
  ko.hp = 0; ko.status = "exhausted";
  moveCard(s, ko.id, { zone: "exhausted" });
  put(s, ["m2", "m3", "m5", "m6", "m9", "m10"], "evacuation");
  s = settle(send(s, { type: "END_TURN" }));
  assert.equal(s.phase, "camp");
  assert.equal(findCard(s, "m1").card.hp, 1);
  assert.equal(s.campaign.halt.eligible.includes("m1"), false);
  assert.equal(s.campaign.facts["aram-siege-depart"], "actif-au-depart");
  assert.ok(engine.dispatch(s, { type: "LEAVE_CAMP" }).error);
  s = send(s, { type: "CAMP_ACTIVITY", activity: "train" });
  assert.equal(findCard(s, "m1").card.xp, 0);
  assert.equal(findCard(s, "m3").card.xp, 2);
  assert.ok(engine.dispatch(s, { type: "CAMP_ACTIVITY", activity: "forage" }).error);
  const ids = allMembers(s).map(c => c.id).sort();
  s = send(s, { type: "LEAVE_CAMP" });
  assert.equal(s.region.id, "sarel-flight");
  assert.equal(s.region.famineCount, 0);
  assert.equal(s.zones.hand.length, 5);
  assert.deepEqual(allMembers(s).map(c => c.id).sort(), ids);
  assert.equal(findCard(s, "m3").card.xp, 2);
});

test("promotion suspends success rewards, persists across continuation and follows 10 then 40 XP", () => {
  let s = fresh();
  findCard(s, "m10").card.xp = 9;
  put(s, ["m10"], "warm-oven");
  s.resources.supplies = 1;
  s = send(s, { type: "END_TURN" });
  assert.equal(s.phase, "awaiting-choice");
  assert.match(s.decision.title, /argent/);
  assert.equal(s.resources.supplies, 1); // supplies reward not yet applied
  assert.equal(s.decision.canSkip, false);
  s = choose(s, "primary");
  assert.equal(findCard(s, "m10").card.rarity, "argent");
  assert.equal(findCard(s, "m10").card.xp, 0);
  assert.equal(findCard(s, "m10").card.domains.travail, 5);
  findCard(s, "m10").card.xp = 39;
  // Training is a public source of XP that also suspends for a gold choice.
  s.phase = "camp"; s.pendingEffects = []; s.decision = null;
  s.campaign.halt = { activity: null, eligible: ["m10"] };
  s = send(s, { type: "CAMP_ACTIVITY", activity: "train" });
  assert.match(s.decision.title, /or/);
  s = choose(s, "effect");
  const c = findCard(s, "m10").card;
  assert.equal(c.rarity, "or");
  assert.equal(c.personalLevel, 1); // stats silver never grants upgraded gold effect
  assert.equal(c.xp, 0);
});

test("two equipment slots both count toward influence and a third replaces only the selected one", () => {
  const s = fresh(), ctx = context(s), c = findCard(s, "m3").card;
  const before = totalValue(s, c);
  const equip = (slot, domain, amount) => campaignRewardOverrides.equip(ctx, { cardId: c.id, eligibleCardIds: [c.id], slot, domain, amount });
  equip(0, "science", 2); equip(1, "travail", 1);
  assert.equal(totalValue(s, c), before + 3);
  equip(1, "guerre", 3);
  assert.deepEqual(c.equipments[0], { domain: "science", amount: 2 });
  assert.equal(totalValue(s, c), before + 5);
  campaignRewardOverrides["equip-offer"](ctx, { eligibleCardIds: [c.id], domain: "science", amount: 1 });
  assert.equal(s.pendingEffects[0].options.length, 2);
  assert.equal(s.pendingEffects[0].optional, true);
});

test("blessings use base eligibility and are limited by explicit unit, with no automatic chapter reward", () => {
  const s = fresh(), ctx = context(s), c = findCard(s, "m3").card;
  const before = c.domains.guerre;
  campaignEffects["campaign-blessing"](ctx, { domain: "guerre", unit: "fixture-1" });
  campaignEffects["campaign-blessing"](ctx, { domain: "guerre", unit: "fixture-2" });
  assert.equal(c.domains.guerre, before + 2);
  assert.equal(findCard(s, "m5").card.domains.guerre, 0);
  assert.throws(() => campaignEffects["campaign-blessing"](ctx, { domain: "science", unit: "fixture-1" }));
});

test("failed chapter retry restores random cursor, facts, XP and resources; keeps attempt history", () => {
  let s = fresh();
  const checkpoint = structuredClone(s.campaign.checkpoint);
  for (const c of allMembers(s)) { c.hp = 0; c.status = "exhausted"; c.xp = 0; }
  s.resources.supplies = 0;
  s = send(s, { type: "END_TURN" });
  assert.equal(s.phase, "lost");
  s = send(s, { type: "RETRY_CHAPTER" });
  const expected = structuredClone(checkpoint);
  expected.campaign.attempts = s.campaign.attempts;
  delete s.campaign.checkpoint;
  assert.deepEqual(s, expected);
  assert.equal(s.campaign.attempts.length, 1);
});

test("campaign session restores real commands deterministically", () => {
  const session = new CampaignSession({ seed: 42, difficulty: "normal" });
  for (let i = 0; i < 2; i++) assert.equal(session.send({ type: "END_TURN" }).error, null);
  const copy = new CampaignSession();
  copy.restore(session.exportSave());
  assert.deepEqual(copy.getState(), session.getState());
});

test("Sarel departure offers real costs and retains the chosen narrative fact", () => {
  let s = fresh();
  put(s, ["m2", "m3", "m5", "m6", "m9", "m10"], "evacuation");
  s = settle(send(s, { type: "END_TURN" }));
  s = send(s, { type: "CAMP_ACTIVITY", activity: "forage" });
  s = send(s, { type: "LEAVE_CAMP" });
  put(s, ["m2", "m3", "m5", "m6", "m9", "m10", "m7"], "marsh-exit");
  s = send(s, { type: "END_TURN" });
  assert.equal(s.phase, "awaiting-choice");
  assert.match(s.decision.title, /dernier passage/);
  const supplies = s.resources.supplies;
  const preserved = choose(s, "preserve-digue");
  assert.equal(preserved.phase, "camp");
  assert.equal(preserved.resources.supplies, supplies - 2);
  assert.equal(preserved.campaign.facts["digue-preservee"], true);
  const beforeHp = allMembers(s).reduce((n, c) => n + c.hp, 0);
  const broken = choose(s, "break-digue");
  assert.equal(broken.phase, "camp");
  assert.equal(broken.resources.supplies, supplies);
  assert.equal(allMembers(broken).reduce((n, c) => n + c.hp, 0), beforeHp - 1);
  assert.equal(broken.campaign.facts["digue-rompue"], true);
});

test("pending promotion reload keeps the exact choice without awarding XP twice", () => {
  const fixtureEngine = { ...engine, createRun(options) {
    const s = engine.createRun(options);
    findCard(s, "m10").card.xp = 9;
    moveCard(s, "m10", { zone: "hand" });
    return s;
  } };
  const session = new CampaignSession({ seed: 42, difficulty: "normal" }, fixtureEngine);
  assert.equal(session.send({ type: "ASSIGN", cardId: "m10", objectiveId: "warm-oven" }).error, null);
  assert.equal(session.send({ type: "END_TURN" }).error, null);
  const pending = session.getState();
  assert.match(pending.decision.title, /argent/);
  const restored = new CampaignSession({ seed: 1, difficulty: "normal" }, fixtureEngine);
  restored.restore(session.exportSave());
  assert.deepEqual(restored.getState(), pending);
  const result = restored.send({ type: "CHOOSE_DECISION", decisionId: pending.decision.id, optionId: "effect" });
  assert.equal(result.error, null);
  assert.equal(findCard(result.state, "m10").card.xp, 0);
  assert.equal(findCard(result.state, "m10").card.personalLevel, 1);
  assert.equal(restored.send({ type: "CHOOSE_DECISION", decisionId: pending.decision.id, optionId: "effect" }).error !== null, true);
});

test("public failure and retry commands replay across multiple attempts", () => {
  const session = new CampaignSession({ seed: 137, difficulty: "extreme" }, engine);
  const initial = session.getState();
  for (let i = 0; i < 30 && session.getState().phase !== "lost"; i++) assert.equal(session.send({ type: "END_TURN" }).error, null);
  assert.equal(session.getState().phase, "lost");
  assert.equal(session.send({ type: "RETRY_CHAPTER" }).error, null);
  const state = session.getState();
  assert.equal(state.campaign.attempts.length, 1);
  assert.equal(state.rng, initial.rng);
  assert.equal(state.resources.supplies, initial.resources.supplies);
  assert.deepEqual(state.zones, initial.zones);
  const restored = new CampaignSession({ seed: 1, difficulty: "normal" }, engine);
  restored.restore(session.exportSave());
  assert.deepEqual(restored.getState(), state);
  assert.deepEqual(engine.replay(initial, session.exportSave().commands), state);
});
