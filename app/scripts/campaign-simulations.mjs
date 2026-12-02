import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { CampaignSession } from "../src/application/v2/CampaignSession.js";
import { createCampaignEngine } from "../src/application/v2/createCampaignEngine.js";
import { allMembers, assertUniqueCards } from "../src/domain/v2/zones.js";
import { CAMPAIGN_RULESET } from "../src/content/v2/campaign.js";
import { campaignPlan, CAMPAIGN_PROFILE_VERSION } from "./lib/campaign-profiles.mjs";

const out = path.resolve("work/campaign-2026-10-30");
assert.equal(CAMPAIGN_RULESET, "campaign.1-dev", "Outil historique sans héros : utiliser heroes-simulations.mjs, conserver les preuves campaign.1-dev.");
fs.mkdirSync(out, { recursive: true });
const profiles = ["rapide", "prudent", "opportuniste"];
const fixtures = {};
function run(seed, profile, difficulty, halt, batch) {
  const options = { seed, difficulty, banner: "builders" };
  const session = new CampaignSession(options, createCampaignEngine({ captureSnapshots: false }));
  const metrics = { batch, seed, profile, difficulty, halt, actions: 0, famine: 0, victims: 0, wounds: 0, ko: 0, xpGains: 0, promotions: 0, neutralized: 0, activity: null };
  for (; metrics.actions < 500; metrics.actions++) {
    const s = session.getState();
    if (["lost", "campaign-complete"].includes(s.phase)) break;
    if (s.phase === "camp" && !fixtures.camp) fixtures.camp = session.exportSave();
    if (s.region.id === "sarel-flight" && !fixtures.sarel) fixtures.sarel = session.exportSave();
    if (s.decision?.options.some(o => o.equipment) && !fixtures.equipment) fixtures.equipment = session.exportSave();
    const command = campaignPlan(session.engine, s, profile, halt);
    assert(command, "Politique de campagne manquante");
    const result = session.send(command);
    assert.equal(result.error, null, JSON.stringify({ command, phase: s.phase, error: result.error }));
    assertUniqueCards(result.state);
    for (const e of result.events) {
      if (e.type === "famine") { metrics.famine++; metrics.victims += e.count; }
      if (e.type === "damage") metrics.wounds += e.before - e.after;
      if (e.type === "exhausted" && allMembers(result.state).some(c => c.id === e.cardId)) metrics.ko++;
      if (e.type === "campaign-xp") metrics.xpGains++;
      if (e.type === "campaign-promoted") metrics.promotions++;
      if (e.type === "campaign-halt") metrics.activity = e.activity;
      if (e.type === "objective-completed" && s.objectives.some(o => o.id === e.objectiveId && o.kind === "antagonist")) metrics.neutralized++;
    }
  }
  const end = session.getState();
  const restored = new CampaignSession();
  restored.restore(session.exportSave());
  assert.deepEqual(restored.getState(), end);
  if (end.phase === "campaign-complete" && !fixtures.complete) fixtures.complete = session.exportSave();
  if (end.phase === "lost" && !fixtures.lost) fixtures.lost = session.exportSave();
  return { ...metrics, outcome: end.phase === "campaign-complete" ? "complete" : end.phase === "lost" ? end.defeatReason : "action-limit", chapters: end.campaign.completed.length,
    turns: end.campaign.totalTurns + (end.phase === "campaign-complete" ? 0 : end.turn), supplies: end.resources.supplies,
    members: allMembers(end).map(c => ({ id: c.id, hp: c.hp, rarity: c.rarity, xp: c.xp, equipment: c.equipments.length })), replayIdentical: true };
}
const results = [];
for (const profile of profiles) for (const halt of ["forage", "heal", "train"]) results.push(run(42, profile, "normal", halt, "pilot"));
assert(results.every(r => r.outcome !== "action-limit"), "Le pilote comporte une limite d’actions.");
for (const seed of [42, 137, 2026]) for (const profile of profiles) for (const difficulty of ["normal", "hard", "extreme"]) results.push(run(seed, profile, difficulty, "auto", "comparison"));
assert(results.every(r => r.outcome !== "action-limit"), "La comparaison comporte une limite d’actions.");
fs.writeFileSync(path.join(out, "simulations.json"), JSON.stringify({ rulesetId: CAMPAIGN_RULESET, policy: CAMPAIGN_PROFILE_VERSION, heroes: "deferred", results }, null, 2));
fs.writeFileSync(path.join(out, "fixtures.json"), JSON.stringify(fixtures, null, 2));
console.log(JSON.stringify({ cases: results.length, complete: results.filter(r => r.outcome === "complete").length, lost: results.filter(r => r.outcome !== "complete").length, replays: results.length, fixtures: Object.keys(fixtures) }));
