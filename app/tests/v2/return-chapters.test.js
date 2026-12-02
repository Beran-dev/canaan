import { influenceRule } from "../../src/content/v2/main-condition.js";
import test from "node:test";
import assert from "node:assert/strict";
import { createCampaignEngine } from "../../src/application/v2/createCampaignEngine.js";
import { CAMPAIGN_CONFRONTATIONS, campaignPlayableCount } from "../../src/content/v2/campaign.js";
import { moveCard, assertUniqueCards } from "../../src/domain/v2/zones.js";
const engine = createCampaignEngine({ captureSnapshots: false });
const send = (s, c) => { const r = engine.dispatch(s, c); assert.equal(r.error, null); assertUniqueCards(r.state); return r.state; };
function settle(s, option) {
  while (s.decision) {
    const d = s.decision;
    s = send(s, d.canSkip ? { type: "SKIP_REWARD", decisionId: d.id } : { type: "CHOOSE_DECISION", decisionId: d.id, optionId: d.options.find(o => o.id === option)?.id ?? d.options[0].id });
  }
  return s;
}
function win(s, option) {
  s.objectives[0].condition = { type: "total", amount: 1 };
  moveCard(s, "m10", { objectiveId: s.objectives[0].id });
  return settle(send(s, { type: "END_TURN" }), option);
}
const leave = s => send(send(s, { type: "CAMP_ACTIVITY", activity: "forage" }), { type: "LEAVE_CAMP" });
function meren() {
  let s = engine.createRun({ seed: 42, heroId: "hador" });
  for (let i = 0; i < 3; i++) s = leave(win(s));
  for (const c of CAMPAIGN_CONFRONTATIONS) {
    s = send(s, { type: "CHOOSE_CONFRONTATION", chapterId: c.id }); s = leave(win(s));
  }
  return s;
}
test("five confrontations lead through halts to Méren and Rémat with independent checkpoints", () => {
  let s = meren();
  assert.equal(campaignPlayableCount(), 12);
  assert.equal(s.region.id, "meren-archives"); assert.equal(s.region.index, 9);
  assert.equal(s.campaign.checkpoint.region.id, s.region.id);
  assert.equal(s.objectives.filter(o => o.kind === "secondary").length, 4);
  s = win(s, "copies");
  assert.equal(s.campaign.facts["preuves-sauvees"], true);
  assert.equal(s.campaign.facts["copies-emportees"], true);
  s = leave(s);
  assert.equal(s.region.id, "remat-crossing"); assert.equal(s.region.index, 10);
  assert.equal(s.campaign.checkpoint.campaign.facts["preuves-sauvees"], true);
  const checkpoint = structuredClone(s.campaign.checkpoint);
  s.phase = "lost"; s.campaign.facts["voies-reparties"] = true; s.resources.supplies = 0;
  s = send(s, { type: "RETRY_CHAPTER" });
  assert.equal(s.campaign.facts["voies-reparties"], undefined);
  assert.deepEqual(s.zones, checkpoint.zones); assert.equal(s.rng, checkpoint.rng);
  s = win(s, "separate");
  assert.equal(s.phase, "camp"); assert.equal(s.campaign.completed.length, 10);
  assert.equal(s.campaign.facts["alliance-passee"], true);
  assert.equal(s.campaign.facts["voies-reparties"], true);
});
test("Méren always saves the essential proof; artisans are an optional paid alternative", () => {
  const start = meren();
  const aided = win(structuredClone(start), "artisans");
  assert.equal(aided.campaign.facts["archives-etayees"], true);
  assert.equal(aided.campaign.facts["temoins-accompagnes"], true);
  delete start.campaign.facts["captifs-liberes"];
  const unaided = win(start, "witnesses");
  assert.equal(unaided.campaign.facts["preuves-sauvees"], true);
  assert.equal(unaided.campaign.facts["temoins-accompagnes"], true);
  assert.equal(unaided.campaign.facts["archives-etayees"], undefined);
});
