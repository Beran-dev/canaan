import fs from "node:fs";
import assert from "node:assert/strict";
import { createRegionEngine } from "../src/application/v2/createRegionEngine.js";
import { allMembers, locations } from "../src/domain/v2/zones.js";
import { random } from "../src/domain/random.js";
import {
  excellentPlan,
  profileAction,
  PROFILE_SEEDS,
  PLAYER_PROFILES,
} from "./lib/player-profiles.mjs";
import {
  SIMULATION_DIFFICULTIES,
  advancement,
} from "./lib/simulation-difficulties.mjs";
const target =
  process.argv[2] ??
  "../work/simulations/2026-10-25/difficulties-no-member-cap.json";
const data = fs.existsSync(target)
  ? JSON.parse(fs.readFileSync(target))
  : {
      protocol: {
        profileVersion: 2,
        seeds: PROFILE_SEEDS,
        profiles: ["excellent", "good", "medium", "mediocre"],
        difficulties: SIMULATION_DIFFICULTIES,
        advancement:
          "20 percent per completed region; victory 100; partial current region excluded",
        routes: "fixed",
        cap: 500,
      },
      runs: [],
    };
const engines = Object.fromEntries(
  Object.entries(SIMULATION_DIFFICULTIES).map(([id, { label, ...camp }]) => [
    id,
    createRegionEngine({
      journey: true,
      camp,
      captureSnapshots: false,
      protectEvaluationInputs: false,
    }),
  ]),
);
assert(
  data.runs.every(
    (r) => r.rulesetId === engines[r.difficulty].createRun(r.options).rulesetId,
  ),
  "Historical rules differ: use a new output file",
);
const started = Date.now();
for (const difficulty of Object.keys(engines))
  for (const seed of PROFILE_SEEDS)
    for (const banner of ["builders", "watchers", "conquerors"])
      for (const branch of ["marsh", "pass"])
        for (const middle of ["oasis", "ruins"])
          for (const profile of data.protocol.profiles) {
            const route = [branch, middle, "highlands", "canaan"];
            if (
              data.runs.some(
                (r) =>
                  r.difficulty === difficulty &&
                  r.seed === seed &&
                  r.banner === banner &&
                  r.profile === profile &&
                  JSON.stringify(r.route) === JSON.stringify(route),
              )
            )
              continue;
            const engine = engines[difficulty],
              options = { seed, banner },
              rng = { rng: (seed ^ 0xa91f43) >>> 0 };
            let state = engine.createRun(options),
              commands = [],
              famine = 0,
              advised = 0,
              chaos = 0;
            while (
              !["won", "lost"].includes(state.phase) &&
              commands.length < 500
            ) {
              let batch;
              if (state.phase === "route-choice")
                batch = [
                  {
                    type: "CHOOSE_ROUTE",
                    regionId: route[state.region.index - 1],
                  },
                ];
              else if (profile === "excellent")
                batch = excellentPlan(engine, state);
              else {
                const choice = profileAction(engine, state, profile, () =>
                  random(rng),
                );
                if (choice.source === "advised") advised++;
                else chaos++;
                batch = [choice.command];
              }
              for (const command of batch) {
                const r = engine.dispatch(state, command);
                assert.equal(r.error, null);
                state = r.state;
                commands.push(command);
                famine += r.events.filter((e) => e.type === "famine").length;
                const cards = locations(state, { includeBurned: true }).flatMap(
                  (l) => l.cards,
                );
                assert.equal(cards.length, state.cardCount);
                assert.equal(
                  new Set(cards.map((c) => c.id)).size,
                  state.cardCount,
                );
              }
            }
            const record = {
              difficulty,
              seed,
              banner,
              route,
              profile,
              phase: state.phase,
              reason: state.defeatReason ?? null,
              region: state.region.index,
              progress: advancement(state),
              turns:
                state.journey.totalTurns +
                (state.phase === "won" ? 0 : state.turn),
              food: state.resources.supplies,
              hp: allMembers(state).reduce((n, c) => n + c.hp, 0),
              burned: state.zones.burned.length,
              famine,
              advised,
              random: chaos,
              options,
              commands,
              rulesetId: state.rulesetId,
            };
            // Full final-state equality with command replay, including RNG and pending effects.
            assert.deepEqual(
              engine.replay(engine.createRun(options), commands),
              state,
            );
            data.runs.push(record);
            if (data.runs.length % 12 === 0) {
              const tmp = target + ".tmp";
              fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
              fs.renameSync(tmp, target);
              console.log(
                JSON.stringify({
                  done: data.runs.length,
                  total: 720,
                  seconds: Math.round((Date.now() - started) / 1000),
                }),
              );
            }
          }
fs.writeFileSync(target, JSON.stringify(data, null, 2));
console.log("COMPLETE " + data.runs.length);
