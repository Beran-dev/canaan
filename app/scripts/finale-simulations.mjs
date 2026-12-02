import fs from "node:fs";
import assert from "node:assert/strict";
import { CampaignSession } from "../src/application/v2/CampaignSession.js";
import { createCampaignEngine } from "../src/application/v2/createCampaignEngine.js";
import { CAMPAIGN_CONFRONTATIONS, CAMPAIGN_RULESET } from "../src/content/v2/campaign.js";
import { heroCard, heroGroup } from "../src/domain/v2/heroes.js";
import { allMembers, assertUniqueCards } from "../src/domain/v2/zones.js";
import { campaignPlan } from "./lib/campaign-profiles.mjs";
const out = "work/finale-2026-10-31";
assert.equal(CAMPAIGN_RULESET, "campaign.6-finale-dev");
fs.mkdirSync(out, { recursive: true });
const ids = CAMPAIGN_CONFRONTATIONS.map(c => c.id);
const orders = [ids, ids.toReversed(), ["oath-house", "pursuer-camp", "water-sanctuary", "quarry-captives", "pass-fortress"]];
const fixtures = {}, results = [], saves = [];
function run(order, heroId, active = false) {
  const session = new CampaignSession({ seed: 42, difficulty: "normal", banner: "builders", heroId }, createCampaignEngine({ captureSnapshots: false }));
  const row = { order, heroId, active, actions: 0, famine: 0, victims: 0, ko: 0, promotions: 0, activeUses: 0 };
  for (; row.actions < 1200; row.actions++) {
    const s = session.getState();
    if (["lost", "campaign-complete"].includes(s.phase)) break;
    let command;
    if (s.phase === "confrontation-choice") {
      fixtures.hub ??= session.exportSave();
      if (s.campaign.confrontations.length) fixtures.partialHub ??= session.exportSave();
      command = { type: "CHOOSE_CONFRONTATION", chapterId: order.find(id => !s.campaign.confrontations.includes(id)) };
    } else {
      if ([...ids, "meren-archives", "remat-crossing", "canaan-lands", "canaan-liberation"].includes(s.region.id)) {
        if (s.phase === "playing" && s.turn === 1) fixtures[s.region.id] ??= session.exportSave();
        if (s.decision?.title.includes("artisan volontaire")) fixtures.volunteer ??= session.exportSave();
        if (s.decision?.title.startsWith("Promotion")) fixtures.promotion ??= session.exportSave();
      }
      if (s.phase === "playing" && active && !s.campaign.heroes.activeUsed) {
        const hero = heroCard(s), group = heroGroup(s);
        if (heroId === "hador" && group && hero.hp > 1) command = { type: "HERO_ACTIVE" };
        if (heroId === "tirsa") {
          const c = s.zones.discard.find(c => c.type === "minion" && c.hp > 0 && !s.pendingRecoveries.includes(c.id));
          if (c) command = { type: "HERO_ACTIVE", cardId: c.id };
        }
      }
      if (!command) {
        let visible = s;
        if (!active && s.phase === "playing") { visible = structuredClone(s); visible.zones.hand = visible.zones.hand.filter(c => c.id !== heroCard(s).id); }
        command = campaignPlan(session.engine, visible, "prudent");
      }
    }
    assert(command, "Politique manquante"); const r = session.send(command); assert.equal(r.error, null, JSON.stringify({ command, phase: s.phase })); assertUniqueCards(r.state);
    for (const e of r.events) {
      if (e.type === "famine") { row.famine++; row.victims += e.count; }
      if (e.type === "exhausted" && allMembers(r.state).some(c => c.id === e.cardId)) row.ko++;
      if (e.type === "campaign-promoted") row.promotions++;
      if (e.type === "hero-active") row.activeUses++;
    }
  }
  assert(row.actions < 1200, "Limite du pilote");
  const end = session.getState(), save = session.exportSave(), replay = new CampaignSession(); replay.restore(save); assert.deepEqual(replay.getState(), end);
  if (end.phase === "campaign-complete") { assert.deepEqual(end.campaign.confrontations, order); fixtures.complete ??= save; }
  else {
    fixtures.lost ??= save;
    const checkpoint = end.campaign.checkpoint;
    assert.equal(session.send({ type: "RETRY_CHAPTER" }).error, null);
    assert.deepEqual(session.getState().zones, checkpoint.zones); assert.equal(session.getState().rng, checkpoint.rng);
    replay.restore(session.exportSave()); assert.deepEqual(replay.getState(), session.getState());
  }
  results.push({ ...row, phase: end.phase, reason: end.defeatReason ?? null, completed: end.campaign.completed, confrontations: end.campaign.confrontations, facts: end.campaign.facts, turns: end.campaign.totalTurns + (end.phase === "lost" ? end.turn : 0), supplies: end.resources.supplies, heroHp: heroCard(end).hp, cardCount: end.cardCount, replayIdentical: true });
  saves.push(save);
}
for (const order of orders) run(order, "hador");
run(orders[0], "hador", true); run(orders[2], "tirsa", true);
fs.writeFileSync(out + "/simulations.json", JSON.stringify({ rulesetId: CAMPAIGN_RULESET, policy: "finale.1", seed: 42, difficulty: "normal", results }, null, 2));
fs.writeFileSync(out + "/fixtures.json", JSON.stringify(fixtures, null, 2));
fs.writeFileSync(out + "/saves.json", JSON.stringify(saves, null, 2));
console.log(JSON.stringify({ cases: results.length, complete: results.filter(r => r.phase === "campaign-complete").length, lost: results.filter(r => r.phase === "lost").length, fixtures: Object.keys(fixtures) }));
