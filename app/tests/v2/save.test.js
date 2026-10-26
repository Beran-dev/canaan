import test from "node:test";
import assert from "node:assert/strict";
import { RegionSession } from "../../src/application/v2/RegionSession.js";
import { RegionSaveStore } from "../../src/infrastructure/RegionSaveStore.js";

function act(session, command) {
  const result = session.send(command);
  assert.equal(result.error, null);
  return result.state;
}
function reload(session) {
  const next = new RegionSession();
  next.restore(JSON.parse(JSON.stringify(session.exportSave())));
  assert.deepEqual(next.getState(), session.getState());
  return next;
}
test("save replays assignments and pending rewards, then resumes the exact choice", () => {
  const a = new RegionSession({
    seed: 42,
    banner: "conquerors",
    config: { handSize: 17 },
  });
  act(a, { type: "ASSIGN", cardId: "m3", objectiveId: "passage" });
  act(a, { type: "ASSIGN", cardId: "m1", objectiveId: "passage" });
  const first = act(a, { type: "END_TURN" });
  assert.equal(first.phase, "awaiting-choice");
  const b = reload(a);
  const choice = {
    type: "CHOOSE_DECISION",
    decisionId: first.decision.id,
    optionId: "m3",
  };
  act(a, choice);
  act(b, choice);
  assert.deepEqual(a.getState(), b.getState());
  assert.match(b.getState().decision.title, /Conquérants/);
  const c = reload(b),
    second = b.getState().decision;
  act(c, { type: "CHOOSE_DECISION", decisionId: second.id, optionId: "m1" });
  assert(c.getState().zones.hand.some((card) => card.id === "m1"));
  reload(c);
});
test("save preserves hunger, burned members and RNG through another turn", () => {
  let a = new RegionSession({ seed: 42 });
  for (let i = 0; i < 9; i++) act(a, { type: "END_TURN" });
  assert.equal(a.getState().region.famineCount, 2);
  assert.equal(a.getState().zones.burned.length, 3);
  const b = reload(a);
  act(a, { type: "END_TURN" });
  act(b, { type: "END_TURN" });
  assert.deepEqual(a.getState(), b.getState());
});
test("incompatible or invalid saves fail atomically and rejected commands are not recorded", () => {
  const a = new RegionSession({ seed: 42 });
  const before = a.getState(),
    save = a.exportSave();
  assert(
    a.send({ type: "ASSIGN", cardId: "missing", objectiveId: "main" }).error,
  );
  assert.deepEqual(a.exportSave(), save);
  for (const invalid of [
    null,
    { ...save, version: 999 },
    { ...save, rulesetId: "obsolete" },
    { ...save, commands: [{ type: "UNKNOWN" }] },
    { ...save, commands: Array(4097).fill({ type: "END_TURN" }) },
  ]) {
    assert.throws(() => a.restore(invalid));
    assert.deepEqual(a.getState(), before);
  }
  const copy = a.exportSave();
  copy.options.seed = 99;
  copy.commands.push({ type: "END_TURN" });
  assert.deepEqual(a.exportSave(), save);
});
test("storage survives browser failures and preserves unreadable data", () => {
  let text = null;
  const storage = {
    getItem: () => text,
    setItem: (_, value) => {
      text = value;
    },
  };
  const store = new RegionSaveStore(() => storage),
    save = new RegionSession({ seed: 42 }).exportSave();
  assert.deepEqual(store.read(), { save: null, error: null });
  assert(store.write(save));
  assert.deepEqual(store.read().save, save);
  text = "broken json";
  assert(store.read().error);
  assert.equal(text, "broken json");
  const blocked = new RegionSaveStore(() => {
    throw Error("blocked");
  });
  assert(blocked.read().error);
  assert.equal(blocked.write(save), false);
  storage.setItem = () => {
    throw Error("quota");
  };
  assert.equal(store.write(save), false);
  assert.equal(text, "broken json");
});
