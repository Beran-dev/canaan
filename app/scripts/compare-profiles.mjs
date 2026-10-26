import { run } from "./lib/profile-run.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
import { JourneySession } from "../src/application/v2/JourneySession.js";
import {
  rankRun,
  PROFILE_SEEDS,
  PLAYER_PROFILES,
  PROFILE_VERSION,
} from "./lib/player-profiles.mjs";
const cells = [],
  started = Date.now();
for (const seed of PROFILE_SEEDS)
  for (const banner of ["builders", "watchers", "conquerors"])
    for (const branch of ["marsh", "pass"])
      for (const middle of ["oasis", "ruins"]) {
        const route = [branch, middle, "highlands", "canaan"];
        const strategies = ["balanced", "provisions", "economy"].map((style) =>
          run(seed, banner, route, style),
        );
        const excellent = strategies[0],
          perfect = [...strategies].sort((a, b) => rankRun(b) - rankRun(a))[0],
          chaos = run(seed, banner, route, "random");
        const selected = {
          excellent,
          good: run(seed, banner, route, "good"),
          mediocre: run(seed, banner, route, "mediocre"),
          perfect,
          medium: run(seed, banner, route, "medium"),
          random: chaos,
        };
        for (const r of Object.values(selected)) {
          const replay = new JourneySession();
          replay.restore(r.save);
          assert.equal(replay.getState().phase, r.phase);
        }
        cells.push({
          seed,
          banner,
          route,
          selected,
          portfolio: strategies.map(({ save, objectives, regions, ...r }) => r),
        });
        if (cells.length % 4 === 0)
          console.log(
            JSON.stringify({
              cells: cells.length,
              total: 60,
              elapsed: Math.round((Date.now() - started) / 1000),
            }),
          );
        fs.writeFileSync(
          process.argv[2] ?? "profile-results-v2.json",
          JSON.stringify(
            {
              protocol: {
                seeds: PROFILE_SEEDS,
                profileVersion: PROFILE_VERSION,
                profiles: Object.keys(PLAYER_PROFILES),
                definitions: PLAYER_PROFILES,
                medium:
                  "Mixed profiles draw per atomic action; random choices may also be appropriate; fixed routes excluded",
                perfect:
                  "clairvoyant best of three fixed heuristics, not a proven optimum",
                fixedRoutes: true,
                cap: 500,
              },
              cells,
            },
            null,
            2,
          ),
        );
      }
console.log("COMPLETE " + cells.length);
