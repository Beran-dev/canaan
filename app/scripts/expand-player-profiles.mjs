import fs from "node:fs";
import assert from "node:assert/strict";
import { run } from "./lib/profile-run.mjs";
import { upgradeProfiles } from "./lib/profile-schema.mjs";
import { JourneySession } from "../src/application/v2/JourneySession.js";
const source =
  process.argv[2] ?? "../work/simulations/2026-10-25/profile-results-four.json";
const target =
  process.argv[3] ?? "../work/simulations/2026-10-25/profile-results-v2.json";
const limit = process.argv.find((a) => a.startsWith("--limit="));
const data = upgradeProfiles(
  JSON.parse(fs.readFileSync(fs.existsSync(target) ? target : source)),
);
const currentRuleset = new JourneySession().getState().rulesetId;
assert(
  data.cells.every((c) =>
    Object.values(c.selected).every((r) => r.save.rulesetId === currentRuleset),
  ),
  "Historical rules differ: start a fresh compare-profiles.mjs campaign instead of mixing results",
);
if (limit) {
  const n = Number(limit.split("=")[1]);
  assert(Number.isInteger(n) && n > 0);
  data.cells = data.cells.slice(0, n);
  data.protocol.sampleLimit = n;
}
let done = 0;
for (const cell of data.cells) {
  for (const id of ["mediocre", "medium", "good"]) {
    if (cell.selected[id]) continue;
    const r = run(cell.seed, cell.banner, cell.route, id);
    const replay = new JourneySession();
    replay.restore(r.save);
    const s = replay.getState();
    assert.equal(s.phase, r.phase);
    assert.equal(s.resources.supplies, r.supplies);
    assert.equal(s.region.index, r.region);
    cell.selected[id] = r;
  }
  const temp = target + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(data, null, 2));
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      fs.renameSync(temp, target);
      break;
    } catch (error) {
      if (attempt === 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  done++;
  if (done % 10 === 0)
    console.log(JSON.stringify({ done, total: data.cells.length }));
}
console.log("COMPLETE " + done);
