import { test } from "node:test";
import assert from "node:assert/strict";
import { shuffledForDisplay } from "../../src/ui/v2/displayOrder.js";
import { campaignSequence, routeProgress } from "../../src/ui/v2/HeaderTools.js";
import { campaignPlayableCount } from "../../src/content/v2/campaign.js";

test("the draw pile is shown shuffled, without touching the pile itself", () => {
  const deck = Object.freeze(["a", "b", "c", "d", "e"]);
  let n = 0;
  const shown = shuffledForDisplay(deck, () => [0.1, 0.9, 0.3, 0.7][n++ % 4]);
  assert.deepEqual([...shown].sort(), [...deck]);
  assert.notDeepEqual(shown, deck);
  assert.deepEqual(deck, ["a", "b", "c", "d", "e"]);
});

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
