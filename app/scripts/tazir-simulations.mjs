import fs from "node:fs";
import assert from "node:assert/strict";
import { CampaignSession } from "../src/application/v2/CampaignSession.js";
import { createCampaignEngine } from "../src/application/v2/createCampaignEngine.js";
import { CAMPAIGN_RULESET } from "../src/content/v2/campaign.js";
import { HEROES } from "../src/content/v2/heroes.js";
import { heroCard, heroGroup } from "../src/domain/v2/heroes.js";
import { allMembers, assertUniqueCards, findCard } from "../src/domain/v2/zones.js";
import { campaignPlan } from "./lib/campaign-profiles.mjs";
const out = "work/tazir-2026-10-30";
assert.equal(CAMPAIGN_RULESET, "campaign.3-tazir-dev", "Outil historique de Tazir : conserver les preuves et utiliser confrontations-simulations.mjs.");
fs.mkdirSync(out, { recursive: true });
const results = [], fixtures = {};
function plan(engine, s, mode, halt) {
  const hero = heroCard(s), group = heroGroup(s), h = s.campaign.heroes;
  if (s.decision?.title.startsWith("Partager le fardeau")) {
    const d = s.decision, option = d.options.find(o => o.id === "keep") ?? [...d.options].sort((a, b) => findCard(s, b.cardId).card.hp - findCard(s, a.cardId).card.hp)[0];
    return { type: "CHOOSE_DECISION", decisionId: d.id, optionId: option.id };
  }
  if (s.decision?.title === "Prendre la route depuis Tazir") {
    const care = s.decision.options.find(o => o.id === "support-distributors");
    return { type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: care?.id ?? "share-depots" };
  }
  if (mode === "active" && s.phase === "playing" && !h.activeUsed) {
    if (h.id === "hador" && group && hero.hp > 1) return { type: "HERO_ACTIVE" };
    if (h.id === "tirsa") { const c = s.zones.discard.find(c => c.type === "minion" && c.hp > 0 && !s.pendingRecoveries.includes(c.id)); if (c) return { type: "HERO_ACTIVE", cardId: c.id }; }
  }
  let visible = s;
  if (mode === "reserve" && s.phase === "playing") { visible = structuredClone(s); visible.zones.hand = visible.zones.hand.filter(c => c.id !== hero.id); }
  return campaignPlan(engine, visible, "prudent", halt);
}
function run(heroId, mode, halt = "auto") {
  const options = { seed: 42, difficulty: "normal", banner: "builders", heroId };
  const session = new CampaignSession(options, createCampaignEngine({ captureSnapshots: false }));
  const row = { heroId, mode, halt, actions: 0, famine: 0, victims: 0, ko: 0, activeUses: 0, errors: 0 };
  for (; row.actions < 500; row.actions++) {
    const s = session.getState();
    if (["lost", "campaign-complete"].includes(s.phase)) break;
    if (s.phase === "camp" && s.region.id === "sarel-flight") fixtures.haltBeforeTazir ??= session.exportSave();
    if (s.region.id === "tazir-refuge") {
      fixtures.tazir ??= session.exportSave();
      if (s.decision?.title === "Prendre la route depuis Tazir") fixtures.choice ??= session.exportSave();
    }
    const command = plan(session.engine, s, mode, halt); assert(command, "Politique manquante");
    const r = session.send(command); assert.equal(r.error, null, JSON.stringify(command)); assertUniqueCards(r.state);
    for (const e of r.events) {
      if (e.type === "famine") { row.famine++; row.victims += e.count; }
      if (e.type === "exhausted" && allMembers(r.state).some(c => c.id === e.cardId)) row.ko++;
      if (e.type === "hero-active") row.activeUses++;
    }
  }
  const end = session.getState(); assert(row.actions < 500, "Limite d’actions");
  const replay = new CampaignSession(); replay.restore(session.exportSave()); assert.deepEqual(replay.getState(), end);
  if (end.phase === "campaign-complete") fixtures.complete ??= session.exportSave();
  results.push({ ...row, phase: end.phase, reason: end.defeatReason ?? null, chapters: end.campaign.completed, turns: end.campaign.totalTurns + (end.phase === "lost" ? end.turn : 0), heroHp: heroCard(end).hp, supplies: end.resources.supplies, cardCount: end.cardCount, facts: end.campaign.facts, replayIdentical: true });
}
for (const id of Object.keys(HEROES)) run(id, "reserve");
for (const id of ["hador", "tirsa"]) run(id, "active");
for (const halt of ["forage", "heal", "train"]) run("hador", "active", halt);
fs.writeFileSync(out + "/simulations.json", JSON.stringify({ rulesetId: CAMPAIGN_RULESET, policy: "tazir.1", seed: 42, difficulty: "normal", results }, null, 2));
fs.writeFileSync(out + "/fixtures.json", JSON.stringify(fixtures, null, 2));
console.log(JSON.stringify({ cases: results.length, complete: results.filter(r => r.phase === "campaign-complete").length, lost: results.filter(r => r.phase === "lost").length, fixtures: Object.keys(fixtures) }));
