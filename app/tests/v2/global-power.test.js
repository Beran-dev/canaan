import test from "node:test";
import assert from "node:assert/strict";
import { V2App } from "../../src/ui/v2/V2App.js";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import {
  isGlobalPower,
  canPlayGlobalPower,
} from "../../src/ui/v2/dragTargets.js";
test("global powers validate costs and recall targets without accepting targeted powers", () => {
  const s = createRegionEngine().createRun({
    seed: 42,
    config: { handSize: 17 },
  });
  const card = (id) => s.zones.hand.find((c) => c.id === id);
  assert(isGlobalPower(card("p1")));
  assert(isGlobalPower(card("p5")));
  assert(!isGlobalPower(card("p2")));
  assert(canPlayGlobalPower(s, card("p1")));
  assert(!canPlayGlobalPower(s, card("p5")));
  s.resources.command = 0;
  assert(!canPlayGlobalPower(s, card("p1")));
  s.resources.command = 2;
  s.phase = "awaiting-choice";
  assert(!canPlayGlobalPower(s, card("p1")));
});
test("double-click and global drops send the same untargeted command, only while available", () => {
  const s = createRegionEngine().createRun({
      seed: 42,
      config: { handSize: 17 },
    }),
    commands = [];
  const view = {
    busy: false,
    session: { getState: () => s },
    send: (c) => commands.push(c),
    notice: () => {},
  };
  V2App.prototype.playGlobal.call(view, "p1");
  assert.deepEqual(commands, [{ type: "PLAY_POWER", cardId: "p1" }]);
  view.busy = true;
  V2App.prototype.playGlobal.call(view, "p1");
  view.busy = false;
  V2App.prototype.playGlobal.call(view, "p2");
  V2App.prototype.playGlobal.call(view, "p5");
  assert.equal(commands.length, 1);
});
