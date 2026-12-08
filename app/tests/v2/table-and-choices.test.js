import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Line endings depend on the checkout (CRLF on Windows): the patterns below expect LF.
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\r\n/g, "\n");

test("a profile is deleted from the list of profiles, and only after its own confirmation", () => {
  const launcher = read("../../launcher/launcher.js");
  const profiles = launcher.slice(launcher.indexOf("function profilesMenu"), launcher.indexOf("function profileMenu"));
  assert.match(profiles, /side: lines\.length \? \{ label: "Supprimer", run: \(\) => \{[^}]*deleteMenu\(p\)/);
  assert.doesNotMatch(launcher, /"Supprimer le profil"/, "no second way to delete inside the profile");
  const confirm = launcher.slice(launcher.indexOf("function deleteMenu"), launcher.indexOf("function announce"));
  assert.match(confirm, /Supprimer définitivement/);
  assert.match(confirm, /back\("Annuler"\),\n  \], \(\) => profilesMenu\(profile - 1\), 1\);/, "Annuler is selected first");
});
