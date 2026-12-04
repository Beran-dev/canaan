import test from "node:test";
import assert from "node:assert/strict";
import { saltRegion } from "../../src/content/v2/salt-region.js";
import { JOURNEY_REGIONS } from "../../src/content/v2/journey.js";
import {
  objectiveType,
  preparationTypes,
  preparationLegend,
} from "../../src/ui/v2/objectiveTypes.js";

test("objective type follows its actual reward rather than its id or skill requirement", () => {
  const salt = saltRegion.region.encounters;
  assert.equal(
    objectiveType(salt.find((o) => o.id === "passage")).id,
    "passage",
  );
  assert.equal(
    objectiveType(salt.find((o) => o.id === "bridge")).id,
    "ouvrage",
  );
  assert.equal(
    objectiveType(salt.find((o) => o.id === "stelae")).id,
    "itineraire",
  );
  assert.equal(
    objectiveType(salt.find((o) => o.id === "granary")).id,
    "vivres",
  );
  assert.equal(
    objectiveType(
      JOURNEY_REGIONS.marsh.encounters.find((o) => o.id === "passage"),
    ).id,
    "itineraire",
  );
});
test("principal icons include only eligible preparations and mark obtained ones", () => {
  const main = JOURNEY_REGIONS.marsh.main;
  assert.deepEqual(preparationTypes(main), ["itineraire", "ouvrage"]);
  const html = preparationLegend(
    { region: { preparations: ["passage", "ouvrage"] } },
    main,
  );
  assert.match(html, /ouvrage is-obtained/);
  assert.match(html, /aria-label="Ouvrage [^"]*, obtenu"/);
  assert.match(html, /aria-label="Itinéraire [^"]*, à obtenir"/);
  assert(!html.includes("type-passage"));
});
