import test from "node:test";
import assert from "node:assert/strict";
import { icon } from "../../src/ui/icons.js";
import { labels } from "../../src/ui/v2/presenters.js";
import * as campaign from "../../src/content/v2/campaign.js";
import * as journey from "../../src/content/v2/journey.js";
import * as salt from "../../src/content/v2/salt-region.js";
import * as objectives from "../../src/content/v2/objectives-refactor.js";
import * as confrontations from "../../src/content/v2/confrontations.js";
import * as finale from "../../src/content/v2/finale.js";
import * as returns from "../../src/content/v2/return-chapters.js";

// Every preparation shown on the board (chip, type mark, reward seal) needs its own drawing:
// an unknown name silently falls back to the generic "route" icon, and an unknown label shows the raw tag.
function preparationTags() {
  const tags = new Set();
  const seen = new Set();
  const walk = (value) => {
    if (!value || typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (value.type === "preparation" && typeof value.tag === "string") tags.add(value.tag);
    if (value.type === "preparations" && Array.isArray(value.tags)) value.tags.forEach((t) => tags.add(t));
    if (value.dangers) for (const tag of [value.dangers.entry, value.dangers.wave?.mainProtection, value.dangers.wave?.secondaryProtection, value.dangers.wave?.periodProtection, value.dangers.growth?.protection]) if (typeof tag === "string") tags.add(tag);
    for (const child of Object.values(value)) walk(typeof child === "function" ? null : child);
  };
  for (const module of [campaign, journey, salt, objectives, confrontations, finale, returns]) walk(module);
  return [...tags];
}

test("chaque préparatif a sa propre icône et son nom, sans repli sur la route ni mot technique", () => {
  const tags = preparationTags();
  for (const tag of ["passage", "ouvrage", "itineraire", "toits", "reperes", "canal"]) assert.ok(tags.includes(tag), `préparatif attendu dans le contenu : ${tag}`);
  const fallback = icon("route");
  for (const tag of tags) {
    assert.notEqual(icon(tag), fallback, `le préparatif « ${tag} » n’a pas d’icône`);
    assert.ok(labels[tag], `le préparatif « ${tag} » n’a pas de nom affichable`);
  }
  assert.equal(new Set(tags.map(icon)).size, tags.length, "deux préparatifs partagent la même icône");
});
