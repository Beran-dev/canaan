import fs from "node:fs";
import assert from "node:assert/strict";
import { CampaignSession } from "../src/application/v2/CampaignSession.js";
import { createCampaignEngine } from "../src/application/v2/createCampaignEngine.js";
import { HEROES } from "../src/content/v2/heroes.js";
import { CAMPAIGN_RULESET } from "../src/content/v2/campaign.js";
import { heroCard, heroGroup } from "../src/domain/v2/heroes.js";
import { allMembers, findCard, assertUniqueCards } from "../src/domain/v2/zones.js";
import { campaignPlan } from "./lib/campaign-profiles.mjs";
const out = "work/heroes-2026-10-30";
assert.equal(CAMPAIGN_RULESET, "campaign.2-heroes-dev", "Outil historique des deux chapitres : conserver ses preuves et utiliser tazir-simulations.mjs.");
fs.mkdirSync(out, { recursive: true });
const results = [], fixtures = {};
function plan(engine, s, mode) {
  const h = s.campaign.heroes, hero = heroCard(s), group = heroGroup(s);
  if (s.decision?.title.startsWith("Partager le fardeau")) {
    const options = s.decision.options;
    const keep = options.find(o => o.id === "keep");
    const safe = [...options].filter(o => findCard(s, o.cardId)?.card.hp > 1).sort((a, b) => findCard(s, b.cardId).card.hp - findCard(s, a.cardId).card.hp)[0];
    return { type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: (keep ?? safe ?? options[0]).id };
  }
  if (s.phase === "playing" && !s.decision && mode !== "parked" && !h.activeUsed) {
    if (h.id === "eshara" && s.zones.deck.length >= 2) return { type: "HERO_ACTIVE" };
    if (h.id === "hador" && group && hero.hp > 1) return { type: "HERO_ACTIVE" };
    if (h.id === "maira" && group?.attached.length >= 2) return { type: "HERO_ACTIVE" };
    if (h.id === "elem") { const o = s.objectives.find(o => o.kind === "secondary" && o.status === "active" && o.attached.length && o.threat && !engine.evaluate(s, o) && !o.heroWard); if (o) return { type: "HERO_ACTIVE", objectiveId: o.id }; }
    if (h.id === "tirsa") { const c = s.zones.discard.find(c => c.type === "minion" && c.hp > 0 && !s.pendingRecoveries.includes(c.id)); if (c) return { type: "HERO_ACTIVE", cardId: c.id }; }
  }
  let visible = s;
  if (mode === "parked" && s.phase === "playing") { visible = structuredClone(s); visible.zones.hand = visible.zones.hand.filter(c => c.id !== hero.id); }
  if (mode === "guarded" && s.phase === "playing" && !s.decision) {
    const hand = s.zones.hand.filter(c => c.type === "minion");
    if (group && !engine.evaluate(s, group) && hand.length) return { type: "ASSIGN", cardId: hand[0].id, objectiveId: group.id };
    if (!group && hand.some(c => c.id === hero.id)) {
      const safe = s.objectives.find(o => o.kind === "secondary" && o.status === "active" && !o.threat && engine.evaluate(s, { ...o, attached: [...o.attached, ...hand] }));
      if (safe) return { type: "ASSIGN", cardId: hero.id, objectiveId: safe.id };
    }
    visible = structuredClone(s); visible.zones.hand = visible.zones.hand.filter(c => c.id !== hero.id);
  }
  const command = campaignPlan(engine, visible, "prudent");
  // Engagement policy does not send a one-PV hero into an unprotected entry.
  if (command?.type === "ASSIGN" && command.cardId === hero.id) {
    const o = s.objectives.find(o => o.id === command.objectiveId);
    if (hero.hp <= 1 && o.dangers?.entry && !s.region.preparations.includes(o.dangers.entry) && !hero.shield) return { type: "END_TURN" };
  }
  return command;
}
function run(heroId, banner, mode) {
  const options = { seed: 42, difficulty: "normal", heroId, banner };
  const session = new CampaignSession(options, createCampaignEngine({ captureSnapshots: false }));
  const row = { heroId, banner, mode, actions: 0, activeUses: 0, heroAssignments: 0, famine: 0, heroDamage: 0, retryIdentical: null };
  for (; row.actions < 400; row.actions++) {
    const s = session.getState();
    if (["lost", "campaign-complete"].includes(s.phase)) break;
    if (s.region.id === "sarel-flight" && !fixtures.sarel) fixtures.sarel = session.exportSave();
    if (s.phase === "camp" && !fixtures.camp) fixtures.camp = session.exportSave();
    if (s.decision && !fixtures.decision) fixtures.decision = session.exportSave();
    const command = plan(session.engine, s, mode);
    assert(command, "Politique manquante");
    const r = session.send(command); assert.equal(r.error, null, JSON.stringify(command)); assertUniqueCards(r.state);
    for (const e of r.events) {
      if (e.type === "hero-active") row.activeUses++;
      if (e.type === "assigned" && e.cardId === HEROES[heroId].cardId) row.heroAssignments++;
      if (e.type === "damage" && e.cardId === HEROES[heroId].cardId) row.heroDamage += e.before - e.after;
      if (e.type === "famine") row.famine++;
    }
  }
  const end = session.getState();
  assert(row.actions < 400, "Limite d’actions du pilote");
  const replay = new CampaignSession(); replay.restore(session.exportSave()); assert.deepEqual(replay.getState(), end);
  if (end.phase === "lost") {
    fixtures.lost ??= session.exportSave();
    const checkpoint = end.campaign.checkpoint;
    assert.equal(session.send({ type: "RETRY_CHAPTER" }).error, null);
    assert.deepEqual(session.getState().zones, checkpoint.zones);
    assert.equal(session.getState().rng, checkpoint.rng);
    assert.deepEqual(session.getState().campaign.heroes, checkpoint.campaign.heroes);
    replay.restore(session.exportSave()); assert.deepEqual(replay.getState(), session.getState()); row.retryIdentical = true;
  } else fixtures.complete ??= session.exportSave();
  results.push({ ...row, phase: end.phase, reason: end.defeatReason ?? null, chapters: end.campaign.completed.length, heroHp: heroCard(end).hp, supplies: end.resources.supplies, xp: allMembers(end).reduce((n, c) => n + c.xp, 0), replayIdentical: true });
}
for (const id of Object.keys(HEROES)) for (const mode of ["engaged", "parked"]) run(id, "builders", mode);
for (const id of ["maira", "eshara", "tirsa"]) for (const banner of ["watchers", "conquerors"]) run(id, banner, "engaged");
// Focused follow-up: distinguish a careless engagement policy from hero viability.
for (const id of Object.keys(HEROES)) run(id, "builders", "guarded");
fs.writeFileSync(out + "/simulations.json", JSON.stringify({ rulesetId: CAMPAIGN_RULESET, policy: "heroes.1", seed: 42, difficulty: "normal", results }, null, 2));
fs.writeFileSync(out + "/fixtures.json", JSON.stringify(fixtures, null, 2));
console.log(JSON.stringify({ cases: results.length, complete: results.filter(r => r.phase === "campaign-complete").length, lost: results.filter(r => r.phase === "lost").length, fixtures: Object.keys(fixtures) }));
