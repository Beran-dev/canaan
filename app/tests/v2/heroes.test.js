import test from "node:test";
import assert from "node:assert/strict";
import { createCampaignEngine } from "../../src/application/v2/createCampaignEngine.js";
import { CampaignSession } from "../../src/application/v2/CampaignSession.js";
import { HEROES } from "../../src/content/v2/heroes.js";
import { CAMPAIGN_CHAPTERS, CAMPAIGN_CONFRONTATIONS, CAMPAIGN_RETURN_PATH, CAMPAIGN_REGIONS } from "../../src/content/v2/campaign.js";
import { heroForesight, resetHeroRegion } from "../../src/domain/v2/heroes.js";
import { allMembers, moveCard, findCard, assertUniqueCards } from "../../src/domain/v2/zones.js";
import { domainValue } from "../../src/domain/v2/modifiers.js";
const engine = createCampaignEngine({ captureSnapshots: false });
const fresh = (heroId = "hador") => engine.createRun({ seed: 42, difficulty: "normal", banner: "builders", heroId });
const card = (s, id) => findCard(s, id).card;
function send(s, command) { const r = engine.dispatch(s, command); assert.equal(r.error, null); assertUniqueCards(r.state); return r.state; }
function choose(s, optionId) { return send(s, { type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId }); }
function put(s, ids, objectiveId = "evacuation") { for (const id of ids) moveCard(s, id, { objectiveId }); }
function protectedMain(s) { s.region.preparations.push("toits"); s.objectives[0].condition.amount = 999; }

test("Eshara previews fixed routes, every remaining choice, the last confrontation and the finale", () => {
  const s = fresh("eshara"), choices = CAMPAIGN_CONFRONTATIONS.map(c => c.id);
  const preview = (regionId, completed = []) => {
    s.region.id = regionId; s.campaign.confrontations = completed;
    return heroForesight(s);
  };
  for (let i = 0; i < CAMPAIGN_CHAPTERS.length - 1; i++) {
    assert.deepEqual(preview(CAMPAIGN_CHAPTERS[i]).map(o => o.id), CAMPAIGN_REGIONS[CAMPAIGN_CHAPTERS[i + 1]].encounters.slice(0, 2).map(o => o.id));
  }
  assert.deepEqual(preview("tazir-refuge").map(o => o.regionId), choices.flatMap(id => [id, id]));
  assert.deepEqual(preview(choices[1], [choices[0]]).map(o => o.regionId), choices.slice(2).flatMap(id => [id, id]));
  assert.deepEqual(preview(choices.at(-1), choices.slice(0, -1)).map(o => o.regionId), [CAMPAIGN_RETURN_PATH[0], CAMPAIGN_RETURN_PATH[0]]);
  for (let i = 0; i < CAMPAIGN_RETURN_PATH.length - 1; i++) {
    assert.deepEqual(preview(CAMPAIGN_RETURN_PATH[i], choices).map(o => o.id), CAMPAIGN_REGIONS[CAMPAIGN_RETURN_PATH[i + 1]].encounters.slice(0, 2).map(o => o.id));
  }
  assert.deepEqual(preview(CAMPAIGN_RETURN_PATH.at(-1), choices), []);
  s.region.remaining = [{ id: "reserve", title: "Réserve", condition: { type: "total", amount: 3 } }];
  const intel = heroForesight(s); intel[0].condition.amount = 99;
  assert.equal(s.region.remaining[0].condition.amount, 3);
  s.campaign.heroes.intel = intel; s.campaign.heroes.intelStatus = "revealed";
  resetHeroRegion(s);
  assert.deepEqual(s.campaign.heroes.intel, []);
  assert.equal(s.campaign.heroes.intelStatus, null);
});

test("Eshara assignment emits destination-aware intel after Tazir and an explicit end in finale", () => {
  for (const regionId of ["tazir-refuge", "canaan-liberation"]) {
    let s = fresh("eshara");
    s.region.id = regionId;
    if (regionId === "canaan-liberation") s.campaign.confrontations = CAMPAIGN_CONFRONTATIONS.map(c => c.id);
    moveCard(s, "m5", { zone: "hand" });
    const result = engine.dispatch(s, { type: "ASSIGN", cardId: "m5", objectiveId: "wheelwright" });
    assert.equal(result.error, null);
    const h = result.state.campaign.heroes;
    assert.equal(h.passiveUsed, true);
    assert.equal(h.intelStatus, regionId === "tazir-refuge" ? "revealed" : "journey-end");
    assert.deepEqual(result.events.find(e => e.type === "hero-sites-revealed").sites, h.intel);
  }
});

test("Eshara intel replays exactly and rejects the previous campaign ruleset atomically", () => {
  const session = new CampaignSession({ seed: 42, difficulty: "normal", banner: "builders", heroId: "eshara" });
  // Draw until Eshara is available, keeping all members off dangerous objectives.
  while (!session.getState().zones.hand.some(c => c.id === "m5")) {
    assert.equal(session.send({ type: "END_TURN" }).error, null);
  }
  assert.equal(session.send({ type: "ASSIGN", cardId: "m5", objectiveId: "wheelwright" }).error, null);
  const save = session.exportSave(), copy = new CampaignSession();
  copy.restore(save);
  assert.deepEqual(copy.getState(), session.getState());
  assert.ok(copy.getState().campaign.heroes.intel.length);
  const before = copy.getState();
  assert.throws(() => copy.restore({ ...save, rulesetId: "campaign.7-escalation-dev" }));
  assert.deepEqual(copy.getState(), before);
});

test("five heroes select a unique existing instance and preserve banner and card count", () => {
  for (const [id, h] of Object.entries(HEROES)) {
    const s = fresh(id);
    assert.equal(s.cardCount, 17);
    assert.equal(s.banner, "builders");
    assert.equal(allMembers(s).filter(c => c.heroId).length, 1);
    assert.equal(card(s, h.cardId).heroId, id);
  }
  assert.throws(() => fresh("unknown"));
});

test("Hador protects only the first companion arriving after him, not himself or later companions", () => {
  let s = fresh();
  for (const id of ["m2", "m3", "m10"]) moveCard(s, id, { zone: "hand" });
  s = send(s, { type: "ASSIGN", cardId: "m2", objectiveId: "evacuation" });
  assert.equal(card(s, "m2").hp, 3);
  s = send(s, { type: "ASSIGN", cardId: "m3", objectiveId: "evacuation" });
  assert.equal(card(s, "m3").hp, 3);
  s = send(s, { type: "ASSIGN", cardId: "m10", objectiveId: "evacuation" });
  assert.equal(card(s, "m10").hp, 3);
});

test("Hador pays before boosting and invalid active commands are atomic", () => {
  let s = fresh();
  assert.ok(engine.dispatch(s, { type: "HERO_ACTIVE" }).error);
  assert.equal(s.campaign.heroes.activeUsed, false);
  put(s, ["m2"]); card(s, "m2").hp = 1;
  const r = engine.dispatch(s, { type: "HERO_ACTIVE" });
  assert.equal(r.error, null);
  assert.equal(r.state.phase, "lost");
  assert.equal(r.state.defeatReason, "hero-dead");
  assert.equal(r.events.some(e => e.type === "boost"), false);
  s = fresh(); put(s, ["m2"]); card(s, "m2").shield = 1;
  s = send(s, { type: "HERO_ACTIVE" });
  assert.equal(card(s, "m2").hp, 4);
  assert.equal(domainValue(s, card(s, "m2"), "guerre"), 3);
  assert.ok(engine.dispatch(s, { type: "HERO_ACTIVE" }).error);
});

test("Maïra interception is optional, same-group and non-recursive; fatal choice is explicit", () => {
  let s = fresh("maira"); protectedMain(s); put(s, ["m1", "m10"]); card(s, "m1").hp = 1;
  s = send(s, { type: "END_TURN" });
  assert.equal(s.phase, "awaiting-choice");
  assert.match(s.decision.options.find(o => o.id === "m1").label, /échec/);
  const declined = choose(s, "keep");
  assert.equal(card(declined, "m1").hp, 1);
  assert.equal(card(declined, "m10").hp, 3);
  const accepted = choose(s, "m1");
  assert.equal(accepted.phase, "lost");
  assert.equal(accepted.decision, null);
  assert.equal(accepted.pendingEffects.length, 0);
  assert.equal(card(accepted, "m10").hp, 4);
});

test("Maïra active distributes only within her group and does not consume an invalid use", () => {
  let s = fresh("maira");
  assert.ok(engine.dispatch(s, { type: "HERO_ACTIVE" }).error);
  protectedMain(s); put(s, ["m1", "m10", "m3"]);
  s = send(s, { type: "HERO_ACTIVE" });
  s = send(s, { type: "END_TURN" });
  assert.deepEqual(new Set(s.decision.options.map(o => o.cardId)), new Set(["m1", "m10", "m3"]));
  s = choose(s, "m3");
  assert.equal(card(s, "m3").hp, 2);
  assert.equal(card(s, "m10").hp, 4);
  assert.deepEqual(s.campaign.heroes.distribution.used, ["m3"]);
});

test("Élem strengthens local ouvrage protection while engaged, without protecting global or entry damage", () => {
  let s = fresh("elem"); put(s, ["m11"], "rooftops");
  s = send(s, { type: "HERO_ACTIVE", objectiveId: "rooftops" });
  assert.equal(s.objectives.find(o => o.id === "rooftops").heroWard, 2);
  for (let i = 0; i < 2; i++) {
    s = send(s, { type: "END_TURN" });
    assert.equal(card(s, "m11").hp, 2);
  }
  s = send(s, { type: "END_TURN" });
  assert.equal(card(s, "m11").hp, 1);
  s = fresh("elem"); put(s, ["m3"], "rooftops");
  s = send(s, { type: "HERO_ACTIVE", objectiveId: "rooftops" });
  assert.equal(s.objectives.find(o => o.id === "rooftops").heroWard, 1);
  assert.ok(engine.dispatch(fresh("elem"), { type: "HERO_ACTIVE", objectiveId: "evacuation" }).error);
});

test("Eshara reveals real next-chapter sites and reorders a short deck without drawing or duplication", () => {
  let s = fresh("eshara"); moveCard(s, "m5", { zone: "hand" });
  s = send(s, { type: "ASSIGN", cardId: "m5", objectiveId: "wheelwright" });
  assert.deepEqual(s.campaign.heroes.intel.map(o => o.id), ["depth-stakes", "stilt-house"]);
  const before = s.zones.hand.map(c => c.id), top = s.zones.deck.slice(0, 3).map(c => c.id);
  s = send(s, { type: "HERO_ACTIVE" });
  s = choose(s, top[2]); s = choose(s, top[1]);
  assert.deepEqual(s.zones.deck.slice(0, 3).map(c => c.id), top.toReversed());
  assert.deepEqual(s.zones.hand.map(c => c.id), before);
  s = fresh("eshara"); for (const c of [...s.zones.deck]) moveCard(s, c.id, { zone: "discard" });
  assert.ok(engine.dispatch(s, { type: "HERO_ACTIVE" }).error);
  assert.equal(s.campaign.heroes.activeUsed, false);
});

test("Tirsa grants companion XP only once per region, excluding herself and training", () => {
  let s = fresh("tirsa"); put(s, ["m4", "m10"], "warm-oven");
  s = send(s, { type: "END_TURN" });
  assert.equal(card(s, "m4").xp, 1);
  assert.equal(card(s, "m10").xp, 2);
  assert.equal(s.campaign.heroes.passiveUsed, true);
});

test("Tirsa bonus preserves excess XP after an immediate silver promotion", () => {
  let s = fresh("tirsa"); card(s, "m10").xp = 9; put(s, ["m4", "m10"], "warm-oven");
  s = send(s, { type: "END_TURN" });
  assert.equal(s.phase, "awaiting-choice");
  s = choose(s, "primary");
  assert.equal(card(s, "m10").rarity, "argent");
  assert.equal(card(s, "m10").xp, 1);
});

test("Tirsa reserves a living discard member until after hand renewal", () => {
  let s = fresh("tirsa"); moveCard(s, "m3", { zone: "discard" });
  s = send(s, { type: "HERO_ACTIVE", cardId: "m3" });
  assert.equal(findCard(s, "m3").zone, "discard");
  s = send(s, { type: "END_TURN" });
  assert.equal(s.zones.hand.length, 6);
  assert.equal(findCard(s, "m3").zone, "hand");
  assert.equal(s.pendingRecoveries.length, 0);
});

for (const source of ["entry", "local", "antagonist", "wave", "famine", "digue"]) test(`hero death from ${source} stops effects immediately`, () => {
  let s = fresh("hador"); card(s, "m2").hp = 1;
  if (source === "entry") { moveCard(s, "m2", { zone: "hand" }); s = send(s, { type: "ASSIGN", cardId: "m2", objectiveId: "evacuation" }); }
  else if (source === "famine") {
    for (const c of allMembers(s).filter(c => c.id !== "m2")) { c.hp = 0; c.status = "exhausted"; moveCard(s, c.id, { zone: "exhausted" }); }
    s.resources.supplies = 0; s = send(s, { type: "END_TURN" });
  } else {
    protectedMain(s);
    if (source === "local") put(s, ["m2"], "rooftops"); else put(s, ["m2"]);
    if (["wave", "digue"].includes(source)) {
      s.region.id = "sarel-flight"; s.objectives[0].id = "marsh-exit";
      s.objectives[0].dangers = { wave: { period: 2, mainOnly: true, target: "robust" } }; s.turn = 2;
    }
    if (source === "digue") s.objectives[0].condition.amount = 0;
    s = send(s, { type: "END_TURN" });
    if (source === "digue") s = choose(s, "break-digue");
  }
  assert.equal(s.phase, "lost"); assert.equal(s.defeatReason, "hero-dead");
  assert.equal(s.pendingEffects.length, 0); assert.equal(s.decision, null);
  assert.equal(card(s, "m2").hp, 0);
  assert.equal(s.campaign.completed.length, 0);
});

test("hero decisions, active usage and retry replay exactly; old campaigns are rejected atomically", () => {
  const session = new CampaignSession({ seed: 42, difficulty: "normal", heroId: "eshara" }, engine);
  session.send({ type: "HERO_ACTIVE" });
  assert.equal(session.getState().phase, "awaiting-choice");
  const restored = new CampaignSession(); restored.restore(session.exportSave());
  assert.deepEqual(restored.getState(), session.getState());
  const before = restored.getState();
  assert.throws(() => restored.restore({ ...session.exportSave(), rulesetId: "campaign.1-dev" }));
  assert.deepEqual(restored.getState(), before);
});

test("retry restores the selected hero, random cursor and unspent active without gains", () => {
  let s = fresh("hador");
  const before = structuredClone(s.campaign.checkpoint);
  put(s, ["m2"]); card(s, "m2").hp = 1;
  s = send(s, { type: "HERO_ACTIVE" });
  assert.equal(s.phase, "lost"); assert.equal(s.campaign.heroes.activeUsed, true);
  s = send(s, { type: "RETRY_CHAPTER" });
  assert.deepEqual(s.campaign.heroes, before.campaign.heroes);
  assert.deepEqual(s.zones, before.zones);
  assert.equal(s.rng, before.rng);
  assert.equal(s.campaign.attempts.length, 1);
});

test("region transition resets hero uses and preserves identity, banner and progression", () => {
  let s = fresh("tirsa");
  moveCard(s, "m3", { zone: "discard" });
  s = send(s, { type: "HERO_ACTIVE", cardId: "m3" });
  put(s, ["m2", "m3", "m4", "m5", "m6", "m9", "m10"]);
  s = send(s, { type: "END_TURN" });
  assert.equal(s.phase, "camp");
  assert.equal(s.campaign.heroes.activeUsed, true);
  const xp = card(s, "m4").xp;
  s = send(s, { type: "CAMP_ACTIVITY", activity: "forage" });
  s = send(s, { type: "LEAVE_CAMP" });
  assert.equal(s.campaign.heroes.activeUsed, false);
  assert.equal(s.campaign.heroes.passiveUsed, false);
  assert.equal(s.campaign.heroes.id, "tirsa");
  assert.equal(s.banner, "builders");
  assert.equal(card(s, "m4").xp, xp);
});
