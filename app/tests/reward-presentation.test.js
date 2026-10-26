import test from "node:test";
import assert from "node:assert/strict";
import { App } from "../src/ui/App.js";
function harness() {
  const sent = [];
  const app = {
    playbackVersion: 0,
    screen: "game",
    rewardBatchTotal: 0,
    displayState: {},
    root: { querySelector: () => null },
    director: { play: async () => {}, cancel() {} },
    render() {},
    focusDecisionOrGame() {},
    send: (c) => sent.push(c),
  };
  return { app, sent };
}
test("single earned reward automatically draws exactly once after its presentation", async () => {
  const { app, sent } = harness();
  await App.prototype.receive.call(
    app,
    { phase: "rewards", rewards: [{}] },
    [{ type: "secondary" }],
    null,
  );
  assert.deepEqual(sent, [{ type: "CHOOSE_REWARD", choice: "draw" }]);
});
test("multiple reward batch keeps its final reward manual", async () => {
  const { app, sent } = harness();
  await App.prototype.receive.call(
    app,
    { phase: "rewards", rewards: [{}, {}] },
    [{ type: "secondary" }, { type: "secondary" }],
    null,
  );
  assert.equal(app.rewardBatchTotal, 2);
  await App.prototype.receive.call(
    app,
    { phase: "rewards", rewards: [{}] },
    [{ type: "reward" }],
    null,
  );
  assert.deepEqual(sent, []);
  assert.equal(app.rewardBatchTotal, 2);
});
