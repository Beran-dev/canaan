import test from "node:test";
import assert from "node:assert/strict";
import { createCampaignEngine } from "../../src/application/v2/createCampaignEngine.js";
import { allMembers } from "../../src/domain/v2/zones.js";
import { dangerSignal, DANGER_TARGETS, DANGER_TRIGGERS } from "../../src/ui/v2/ObjectiveSignals.js";
import { tokenMarkup } from "../../src/ui/v2/TokenFace.js";
import { icon } from "../../src/ui/icons.js";
import { mainDangerParts } from "../../src/domain/v2/region/objective-dangers.js";
import { SYMBOL_GROUPS, symbolsLegend } from "../../src/ui/v2/symbols.js";
import { preparationEffect, preparationLegend, preparationSource } from "../../src/ui/v2/objectiveTypes.js";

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

test("a danger also says whom it strikes: the most robust, the most fragile, anyone, the group or the member placed", () => {
  const site = (type, extra = {}) => dangerSignal({ threat: { type, ...extra }, threatLabel: "x" }).target;
  assert.equal(site("site-danger", { target: "robust" }), "robust");
  assert.equal(site("site-danger", { target: "fragile" }), "fragile");
  assert.equal(site("damage"), "robust");
  assert.equal(site("occupied-damage"), "robust");
  assert.equal(site("random-member-damage"), "random");
  assert.equal(site("increase-threshold"), undefined);
  assert.equal(dangerSignal({ successDamage: 2 }).target, "group");
  assert.equal(dangerSignal({ threatLabel: "x", globalThreat: true }).target, "robust");
  const state = { region: { preparations: [] } };
  const parts = mainDangerParts(state, { dangers: { entry: "toits", wave: { period: 2, target: "robust", mainOnly: true } } });
  assert.deepEqual(parts.map((p) => p.target), ["entry", "robust"]);
  for (const target of Object.keys(DANGER_TARGETS)) assert.ok(symbolsLegend().includes(icon("target-" + target)), target);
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

test("the three domains are concrete objects, each drawn once; the set-aside drawings stay available", () => {
  const domains = ["guerre", "science", "travail"].map((d) => icon(d));
  const reserve = ["lance", "epee", "polyedre", "lampe", "compas", "outil", "marteau"].map((d) => icon(d));
  const all = [...domains, ...reserve, icon("route"), icon("journal"), icon("scout")];
  assert.equal(new Set(all).size, all.length, "no drawing is shared, and no name falls back to the route");
  assert.match(icon("guerre"), /M4 3l1.5 4 9 9/, "crossed swords");
});

test("the principal names the place that helps it, and that place says so; none is required", () => {
  const main = { kind: "main", dangers: { entry: "toits", wave: { mainProtection: "abri", periodProtection: "relais" }, growth: { protection: "cloches" } } };
  assert.equal(preparationEffect(main, "toits"), "libère l’entrée");
  assert.equal(preparationEffect(main, "abri"), "abrite le principal des vagues");
  assert.equal(preparationEffect(main, "relais"), "espace les vagues");
  assert.equal(preparationEffect(main, "cloches"), "freine la hausse d’influence");
  assert.equal(preparationEffect(main, "autre"), "");
  const place = { id: "roofs", kind: "secondary", title: "Le passage des toits", rewards: [{ type: "preparation", tag: "toits" }] };
  const state = { region: { id: "x", preparations: [] }, objectives: [main, place] };
  assert.equal(preparationSource(state, "toits"), place);
  const legend = preparationLegend(state, main);
  assert.match(legend, /Le passage des toits<\/span><em>libère l’entrée<\/em>/);
  assert.match(legend, /facultatif/);
});

test("a power that strengthens a domain wears its colour; the others stay bronze", () => {
  const engine = createCampaignEngine({ captureSnapshots: false });
  const s = engine.createRun({ seed: 42, difficulty: "normal", banner: "builders", heroId: "hador" });
  const face = (card) => tokenMarkup(s, card).match(/<span class="token-face([^"]*)"/)[1];
  const base = { id: "x", type: "power", name: "x", commandCost: 1, exhaustOnUse: true };
  for (const domain of ["guerre", "science", "travail"])
    assert.match(face({ ...base, effects: [{ type: "boost-domain", domain, amount: 2 }] }), new RegExp("is-power-token domain-" + domain));
  assert.doesNotMatch(face({ ...base, effects: [{ type: "draw", count: 2 }] }), /domain-/);
});

test("a power reads without its text: what it gives, where it goes, this turn only, its extra cost", async () => {
  const { SUPPORT_POWERS } = await import("../../src/content/v2/support-powers.js");
  const { foundationContent } = await import("../../src/content/v2/foundation.js");
  const engine = createCampaignEngine({ captureSnapshots: false });
  const s = engine.createRun({ seed: 42, difficulty: "normal", banner: "builders", heroId: "hador" });
  const powers = [...foundationContent.cards.filter((c) => c.type === "power"), ...SUPPORT_POWERS];
  const reading = (id) => tokenMarkup(s, powers.find((p) => p.id === id)).match(/<span class="card-domains power-reading"[^>]*>(.*?)<\/span><span class="token-health/)[1];
  for (const p of powers) assert.match(reading(p.id), /class="domain-value/, p.id + " gives something");
  for (const [id, domain] of [["p2", "guerre"], ["p3", "science"], ["p4", "travail"]]) {
    assert.match(reading(id), new RegExp(`domain-value ${domain}"[^>]*>.*<b>[+]2</b>`));
    assert.ok(reading(id).includes(icon("target-group")), id + " goes on a group");
  }
  for (const id of ["p1", "p5", "presages"]) assert.ok(!reading(id).includes(icon("target-group")) && !reading(id).includes(icon("place")), id + " needs no target");
  for (const id of ["diversion", "forced-march"]) assert.ok(reading(id).includes(icon("sun")), id + " lasts this turn");
  for (const id of ["p2", "careful-preparation", "night-work"]) assert.ok(!reading(id).includes(icon("sun")), id + " lasts longer");
  assert.match(reading("forced-march"), /is-cost[^>]*>.*<b>−1<\/b>/);
  assert.match(reading("night-work"), /is-cost/);
  assert.match(symbolsLegend(), /Runes ivoire/);
  assert.match(symbolsLegend(), /Soleil/);
});
