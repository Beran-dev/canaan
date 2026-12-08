import { test } from "node:test";
import assert from "node:assert/strict";
import { campaignSequence, routeProgress } from "../../src/ui/v2/HeaderTools.js";
import { campaignPlayableCount } from "../../src/content/v2/campaign.js";

test("the top bar's road counts every chapter and lights the current one", () => {
  const state = { region: { id: "pass-fortress", index: 5 }, campaign: { confrontations: ["oath-house"] } };
  const sequence = campaignSequence(state);
  assert.equal(sequence.length, campaignPlayableCount());
  assert.deepEqual(sequence.slice(3, 6), ["oath-house", "pass-fortress", null]);
  const face = routeProgress(state);
  assert.equal(face.match(/<i /g).length, campaignPlayableCount());
  assert.equal(face.match(/is-done/g).length, 4);
  assert.match(face, /Chapitre 5\/12/);
  assert.match(routeProgress({ region: { id: "marsh", index: 2 } }), /Région 2\/5/);
});
