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

function lands() { let s=meren(); s=leave(win(s,"copies")); return leave(win(s,"separate")); }
test("lands and finale preserve their checkpoints and end only after liberation, with principal priority", () => {
  let s=lands(); assert.equal(s.region.id,"canaan-lands"); assert.equal(s.region.index,11);
  assert.equal(influenceRule(s.objectives[0].condition).amount,30);
  s=leave(win(s,"discreet"));
  assert.equal(s.region.id,"canaan-liberation"); assert.equal(s.region.index,12);
  assert.equal(s.campaign.facts["appel-au-serment"],true);
  assert.equal(influenceRule(s.objectives[0].condition).amount,31);
  assert.equal(s.campaign.checkpoint.region.id,"canaan-liberation");
  const checkpoint=structuredClone(s.campaign.checkpoint);
  s.phase="lost";s.campaign.facts["canaan-liberee"]=true;
  s=send(s,{type:"RETRY_CHAPTER"});
  assert.equal(s.campaign.facts["canaan-liberee"],undefined);
  assert.deepEqual(s.zones,checkpoint.zones);assert.equal(s.rng,checkpoint.rng);
  // The principal must end the campaign before the remaining commander's hit.
  s.objectives.find(o=>o.kind==="antagonist").condition={type:"total",amount:999};
  s=win(s);
  assert.equal(s.phase,"campaign-complete");assert.equal(s.campaign.completed.length,12);
  assert.equal(s.campaign.facts["canaan-liberee"],true);
  assert.equal(s.campaign.confrontations.length,5);
  assert.ok(engine.dispatch(s,{type:"LEAVE_CAMP"}).error);
});
test("protecting families remains viable without discreet approach or numeric sacred blessing", () => {
  let s=lands();s=leave(win(s,"shelter"));
  assert.equal(s.campaign.facts["familles-abritees"],true);
  assert.equal(s.campaign.facts["approche-discrete"],undefined);
  assert.equal(influenceRule(s.objectives[0].condition).amount,33);
  assert.deepEqual(s.campaign.blessings,[]);
  s=win(s);assert.equal(s.phase,"campaign-complete");
});

test("the final route is not locked by optional aids and neutralized leaders are not restored", () => {
  let s=meren(); s.campaign.facts["sevra-neutralisee"]=true;
  s=leave(win(s,"copies")); s=leave(win(s,"separate"));
  assert.equal(s.objectives[1].title,"Les officiers des retranchements");
  s=win(s,"shelter"); s.campaign.facts={"aram-neutralise":true};
  s=leave(s);
  assert.equal(s.region.id,"canaan-liberation");
  assert.equal(influenceRule(s.objectives[0].condition).amount,36);
  assert.equal(s.campaign.facts["appel-au-serment"],undefined);
  assert.equal(s.objectives[1].title,"Le conseil des officiers de l’occupation");
  assert.equal(s.objectives[5].condition.rules[0].amount,11);
  s=win(s);assert.equal(s.phase,"campaign-complete");
});
