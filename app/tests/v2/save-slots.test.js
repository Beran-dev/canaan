import test from "node:test";
import assert from "node:assert/strict";
import { PROFILES, profileNumber, saveKey, describeSave, clearProfile } from "../../src/ui/v2/saveSlots.js";
import { JourneySession } from "../../src/application/v2/JourneySession.js";

function memory(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
    keys: () => [...data.keys()],
  };
}

test("le profil 1 garde les clés d’origine, les profils 2 et 3 ont les leurs", () => {
  assert.deepEqual(PROFILES, [1, 2, 3]);
  assert.equal(saveKey(1, "journey"), "canaan.v2.journey-save");
  assert.equal(saveKey(1, "campaign"), "canaan.v2.campaign-save");
  assert.equal(saveKey(2, "journey"), "canaan.v2.journey-save.p2");
  assert.equal(saveKey(3, "campaign"), "canaan.v2.campaign-save.p3");
  assert.equal(profileNumber("7"), 1, "un profil inconnu retombe sur le premier");
  assert.equal(profileNumber(null), 1);
});

test("un profil résume sa partie, signale une sauvegarde illisible sans la toucher", () => {
  const session = new JourneySession({ seed: 7, banner: "builders", difficulty: "normal" });
  const storage = memory({ [saveKey(2, "journey")]: JSON.stringify(session.exportSave()), [saveKey(3, "journey")]: "{ abîmée" });
  assert.equal(describeSave(1, "journey", storage).status, "empty");
  const summary = describeSave(2, "journey", storage);
  assert.equal(summary.status, "save");
  assert.match(summary.text, /Région 1\/5/);
  assert.equal(describeSave(3, "journey", storage).status, "unreadable");
  assert.equal(storage.getItem(saveKey(3, "journey")), "{ abîmée");
});

test("supprimer un profil n’efface que ses deux sauvegardes", () => {
  const storage = memory({
    [saveKey(1, "journey")]: "1", [saveKey(2, "journey")]: "2", [saveKey(2, "campaign")]: "2c",
    "canaan.v2.journey-save.p2.archive.ancienne": "vieille",
  });
  clearProfile(2, storage);
  assert.deepEqual(storage.keys().sort(), [saveKey(1, "journey"), "canaan.v2.journey-save.p2.archive.ancienne"].sort());
});
