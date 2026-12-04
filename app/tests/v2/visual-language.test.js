import test from "node:test";
import assert from "node:assert/strict";
import { createCampaignEngine } from "../../src/application/v2/createCampaignEngine.js";
import { allMembers } from "../../src/domain/v2/zones.js";
import { dangerSignal, DANGER_TRIGGERS } from "../../src/ui/v2/ObjectiveSignals.js";
import { tokenMarkup } from "../../src/ui/v2/TokenFace.js";
import { SYMBOL_GROUPS, symbolsLegend } from "../../src/ui/v2/symbols.js";

test("a danger says what it costs and when it strikes, never with a bare exclamation mark", () => {
  const site = (type, extra = {}) => dangerSignal({ threat: { type, ...extra }, threatLabel: "x" });
  assert.deepEqual([site("site-danger", { amount: 2 }).value, site("site-danger").trigger], ["−2", "incomplete"]);
  assert.equal(site("damage").trigger, "incomplete");
  assert.equal(site("occupied-damage").trigger, "everyturn");
  assert.equal(site("random-member-damage").trigger, "everyturn");
  assert.equal(site("main-danger").value, "");
  assert.deepEqual(site("increase-threshold"), { symbol: "hourglass", value: "+1", text: "x" });
  assert.equal(dangerSignal({ threatLabel: "x", globalThreat: true }).trigger, "everyturn");
  assert.equal(dangerSignal({ threatLabel: "x", pressure: "doubt" }).symbol, "hourglass");
  assert.equal(dangerSignal({ threatLabel: "x" }).safe, true);
  assert.equal(dangerSignal({}), null);
  for (const signal of [site("site-danger"), site("occupied-damage")]) {
    assert.equal(signal.symbol, "wound");
    assert.ok(DANGER_TRIGGERS[signal.trigger]);
  }
});

test("blue carvings mark a talent or a hero, gold a hero, and a power shows where it goes", () => {
  const engine = createCampaignEngine({ captureSnapshots: false });
  const s = engine.createRun({ seed: 42, difficulty: "normal", banner: "builders", heroId: "hador" });
  const members = allMembers(s);
  const face = (card) => tokenMarkup(s, card).match(/<span class="token-face([^"]*)"/)[1];
  const hero = members.find((c) => c.heroId);
  assert.match(face(hero), /has-special-effect/);
  assert.match(face(hero), /is-hero-token/);
  assert.match(tokenMarkup(s, hero), /hero-laurel/);
  const plain = { ...members.find((c) => !c.heroId), talent: undefined, heroId: undefined };
  assert.doesNotMatch(face(plain), /has-special-effect|is-hero-token/);
  const equipped = { ...plain, equipment: { domain: "guerre", amount: 2 } };
  assert.doesNotMatch(face(equipped), /has-special-effect/, "an equipment alone is no talent");
  assert.match(face({ ...plain, talent: "guardian" }), /has-special-effect/);
  const power = [...Object.values(s.zones).flat()].find((c) => c.type === "power");
  assert.ok(power, "the starting deck has a power");
  assert.match(tokenMarkup(s, { ...power, exhaustOnUse: true }), /class="power-fate"[^>]*>.*M2 6v12/);
  assert.doesNotMatch(face(power), /has-special-effect/);
  assert.match(tokenMarkup(s, { ...power, exhaustOnUse: false }), /power-fate" title="Défaussé après usage"/);
});

test("the Symbols page explains every sign once, and the hero only in the campaign", () => {
  const names = SYMBOL_GROUPS.flatMap((g) => g.items.map((i) => i.name));
  assert.equal(new Set(names).size, names.length);
  const shapeIcon = SYMBOL_GROUPS.flatMap((g) => g.items.map((i) => i.shape + "/" + i.icon));
  assert.equal(new Set(shapeIcon).size, shapeIcon.length, "one sign, one meaning");
  assert.match(symbolsLegend({ campaign: true }), /Cercle doré et laurier/);
  assert.doesNotMatch(symbolsLegend(), /Cercle doré et laurier/);
  for (const trigger of Object.values(DANGER_TRIGGERS)) assert.match(symbolsLegend(), new RegExp(trigger));
});
