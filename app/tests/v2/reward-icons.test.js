import test from "node:test";
import assert from "node:assert/strict";
import { rewardDescriptors } from "../../src/ui/v2/RewardIcons.js";
import { JOURNEY_REGIONS } from "../../src/content/v2/journey.js";

test("every journey reward has a meaningful icon and text, without hiding a choice", () => {
  for (const region of Object.values(JOURNEY_REGIONS)) {
    for (const objective of region.encounters) {
      const rewards = rewardDescriptors(objective, 1);
      assert.equal(rewards.length, objective.rewards.length);
      for (const reward of rewards) {
        assert.notEqual(reward.value, "?", objective.title);
        assert.ok(reward.text.length > 8);
      }
      if (objective.rewards.some((r) => r.type === "recruit-offer"))
        assert.match(
          rewards.find((r) => r.icon === "recruit").text,
          /choix.*défausse.*facultative/i,
        );
    }
  }
});

test("early bonus stays separate from guaranteed supplies and expires at the actual boundary", () => {
  const objective = {
    rewards: [
      { type: "gain-supplies", amount: 2 },
      { type: "early-supplies", amount: 3, beforeTurn: 4 },
    ],
  };
  const before = rewardDescriptors(objective, 3);
  assert.equal(before[0].value, "+2");
  assert.equal(before[0].conditional, undefined);
  assert.equal(before[1].conditional, true);
  assert.equal(before[1].expired, false);
  const after = rewardDescriptors(objective, 4);
  assert.equal(after[1].expired, true);
  assert.match(after[1].text, /avant le tour 4.*expiré/);
});
