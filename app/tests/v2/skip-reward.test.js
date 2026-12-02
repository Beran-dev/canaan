import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { JourneySession } from "../../src/application/v2/JourneySession.js";
import { moveCard, allMembers } from "../../src/domain/v2/zones.js";

test("ignore scouting leaves deck order intact and continues the committed turn", () => {
  const e = createRegionEngine(),
    s = e.createRun({ seed: 42 });
  for (const id of ["m6", "m7"]) moveCard(s, id, { objectiveId: "stelae" });
  const deck = s.zones.deck.map((c) => c.id);
  const r = e.dispatch(s, { type: "END_TURN" });
  assert.equal(r.error, null);
  assert(r.state.decision.canSkip);
  const ignored = e.dispatch(r.state, {
    type: "SKIP_REWARD",
    decisionId: r.state.decision.id,
  });
  assert.equal(ignored.error, null);
  assert.equal(ignored.state.phase, "playing");
  assert.equal(ignored.state.turn, 2);
  assert.deepEqual(
    ignored.state.zones.deck.map((c) => c.id),
    deck.slice(s.config.handSize),
  );
  assert(ignored.state.region.preparations.includes("itineraire"));
  assert(!ignored.events.some((e) => e.type === "scouted"));
  assert(ignored.events.some((e) => e.type === "decision-skipped"));
});
test("ignore equipment gives no equipment and rejects stale or mandatory choices atomically", () => {
  const e = createRegionEngine(),
    s = e.createRun({ seed: 42 });
  for (const id of ["m1", "m3"]) moveCard(s, id, { objectiveId: "passage" });
  const r = e.dispatch(s, { type: "END_TURN" });
  assert.equal(r.error, null);
  for (const state of [
    r.state,
    { ...r.state, decision: { ...r.state.decision, canSkip: false } },
  ]) {
    const wrong = e.dispatch(state, {
      type: "SKIP_REWARD",
      decisionId: state.decision.canSkip ? "stale" : state.decision.id,
    });
    assert(wrong.error);
    assert.deepEqual(wrong.state, state);
  }
  const ignored = e.dispatch(r.state, {
    type: "SKIP_REWARD",
    decisionId: r.state.decision.id,
  });
  assert.equal(ignored.error, null);
  assert.equal(ignored.state.phase, "playing");
  assert(allMembers(ignored.state).every((c) => !c.equipment));
  assert(ignored.state.region.preparations.includes("passage"));
});
test("ignored rewards and subsequent pending choices survive save and replay", () => {
  const reference = JSON.parse(
    fs.readFileSync(
      new URL("../fixtures/v2-objectives-journeys.json", import.meta.url),
    ),
  )[0].save;
  const session = new JourneySession(reference.options);
  for (const command of reference.commands) {
    assert.equal(session.send(command).error, null);
    if (session.getState().decision?.canSkip) break;
  }
  assert(session.getState().decision.canSkip);
  assert.equal(
    session.send({
      type: "SKIP_REWARD",
      decisionId: session.getState().decision.id,
    }).error,
    null,
  );
  const copy = new JourneySession();
  copy.restore(JSON.parse(JSON.stringify(session.exportSave())));
  assert.deepEqual(copy.getState(), session.getState());
  if (copy.getState().decision) assert(copy.getState().decision.canSkip);
});
