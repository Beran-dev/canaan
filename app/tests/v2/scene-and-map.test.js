import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { CONFRONTATION_SITES, CAMPAIGN_ROADS } from "../../src/content/v2/geography.js";
import { CAMPAIGN_CONFRONTATIONS, CAMPAIGN_REGIONS } from "../../src/content/v2/campaign.js";
import { JOURNEY_REGIONS } from "../../src/content/v2/journey.js";
import { REGION_SCENES, regionScene } from "../../src/ui/v2/regionScenes.js";
import { CARAVANS } from "../../src/content/v2/caravans.js";
import { fillGauge, celebrate, rewardFlight, gaugeValue } from "../../src/ui/v2/BoardMotion.js";

test("every campaign confrontation has a place on the painted map, reached from Tazir", () => {
  for (const c of CAMPAIGN_CONFRONTATIONS) {
    const site = CONFRONTATION_SITES[c.id];
    assert.ok(site, c.id);
    assert.ok(site.x > 40 && site.x < 1360 && site.y > 150 && site.y < 800, c.id);
    assert.match(site.road, /^M694 302Q/, c.id);
    assert.ok(site.road.endsWith(`${site.x} ${site.y}`), c.id);
  }
  assert.deepEqual(Object.keys(CONFRONTATION_SITES).sort(), CAMPAIGN_CONFRONTATIONS.map((c) => c.id).sort());
  assert.ok(CAMPAIGN_ROADS.flight);
});

test("each caravan has its scene, banner and landscape", () => {
  for (const c of CARAVANS)
    for (const part of ["scene", "banner", "backdrop"])
      assert.ok(existsSync(new URL(`../../public/assets/ui/caravans/caravan-${c.id}-${part}.webp`, import.meta.url)), `${c.id} ${part}`);
  const screen = readFileSync(new URL("../../src/ui/v2/CaravanSelection.js", import.meta.url), "utf8");
  assert.match(screen, /caravan-backdrops/);
});

test("every journey and campaign region has its painted scene", () => {
  const ids = [...Object.keys(JOURNEY_REGIONS), ...Object.keys(CAMPAIGN_REGIONS)];
  for (const id of ids) {
    const url = regionScene(id);
    assert.ok(url, id);
    assert.ok(existsSync(new URL(url)), id);
  }
  for (const key of REGION_SCENES)
    assert.ok(existsSync(new URL(`../../public/assets/ui/scenes/scene-${key}.webp`, import.meta.url)), key);
  assert.equal(regionScene("unknown-place"), null);
});

test("board motions stay out of the way when nothing can be animated", () => {
  const ctx = { getSpeed: () => 1, isSkipping: () => true };
  assert.equal(gaugeValue(null), null);
  assert.doesNotThrow(() => fillGauge(null, 0, ctx));
  assert.doesNotThrow(() => celebrate({}, ctx, { antagonist: true }));
  assert.equal(rewardFlight(null, null, ctx), 0);
});
