import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fillGauge, celebrate, rewardFlight, gaugeValue } from "../../src/ui/v2/BoardMotion.js";

test("board motions stay out of the way when nothing can be animated", () => {
  const ctx = { getSpeed: () => 1, isSkipping: () => true };
  assert.equal(gaugeValue(null), null);
  assert.doesNotThrow(() => fillGauge(null, 0, ctx));
  assert.doesNotThrow(() => celebrate({}, ctx, { antagonist: true }));
  assert.equal(rewardFlight(null, null, ctx), 0);
});
