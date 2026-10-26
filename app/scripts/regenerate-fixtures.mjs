import fs from "node:fs";
import assert from "node:assert/strict";
import { createRegionEngine } from "../src/application/v2/createRegionEngine.js";
import { excellentPlan } from "./lib/player-profiles.mjs";
function record(banner, journey, branch = "marsh") {
  const options = { seed: 42, banner },
    e = createRegionEngine({
      journey,
      captureSnapshots: false,
      protectEvaluationInputs: false,
    });
  let s = e.createRun(options),
    commands = [], firstCamp = [];
  while (
    !["won", "lost", "region-complete"].includes(s.phase) &&
    commands.length < 500
  ) {
    const batch =
      s.phase === "route-choice"
        ? [
            {
              type: "CHOOSE_ROUTE",
              regionId: [
                branch,
                branch === "marsh" ? "oasis" : "ruins",
                "highlands",
                "canaan",
              ][s.region.index - 1],
            },
          ]
        : excellentPlan(e, s);
    for (const c of batch) {
      const r = e.dispatch(s, c);
      assert.equal(r.error, null);
      s = r.state;
      commands.push(c);
      if (s.phase === "camp" && s.region.index === 1 && !firstCamp.length) firstCamp = structuredClone(commands);
    }
  }
  assert.equal(s.phase, journey ? "won" : "region-complete");
  return {
    options,
    commands,
    firstCamp,
    turns: journey ? s.journey.totalTurns : s.turn,
    save: {
      format: "canaan-region",
      version: 1,
      rulesetId: s.rulesetId,
      options,
      commands,
    },
  };
}
fs.writeFileSync(
  "tests/fixtures/v2-expeditions.json",
  JSON.stringify(
    ["builders", "watchers", "conquerors"].map((b) => {
      const { options, commands, turns } = record(b, false);
      return { options, commands, turns };
    }),
    null,
    2,
  ),
);
fs.writeFileSync(
  "tests/fixtures/v2-diverse-journeys.json",
  JSON.stringify(
    ["marsh", "pass"].map((branch) => {
      const r = record("builders", true, branch);
      return { branch, turns: r.turns, firstCamp: r.firstCamp, save: r.save };
    }),
    null,
    2,
  ),
);
console.log("Five current reference runs recorded");
