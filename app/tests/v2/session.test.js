import test from "node:test";
import assert from "node:assert/strict";
import { RegionSession } from "../../src/application/v2/RegionSession.js";
test("region session owns state and isolates its readers and command results", () => {
  const session = new RegionSession({ seed: 42 });
  const read = session.getState();
  read.resources.supplies = 999;
  assert.equal(session.getState().resources.supplies, 7);
  const result = session.send({ type: "END_TURN" });
  assert.equal(result.error, null);
  result.state.resources.supplies = 888;
  result.events[0].snapshot.turn = 999;
  assert.equal(session.getState().resources.supplies, 6);
  assert.equal(session.getState().turn, 2);
});
