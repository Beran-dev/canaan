import fs from "node:fs";
import { JourneySession } from "../src/application/v2/JourneySession.js";
import { allMembers, locations } from "../src/domain/v2/zones.js";
import { plan } from "./lib/v2-policy.mjs";
const runs = [];
for (const seed of process.env.SEEDS
  ? process.env.SEEDS.split(",").map(Number)
  : [1, 2, 42])
  for (const banner of process.env.BANNER
    ? [process.env.BANNER]
    : ["builders", "watchers", "conquerors"])
    for (const branch of process.env.BRANCH
      ? [process.env.BRANCH]
      : ["marsh", "pass"]) {
      const session = new JourneySession({ seed, banner });
      let commands = 0;
      while (
        !["won", "lost"].includes(session.getState().phase) &&
        commands < 300
      ) {
        const s = session.getState();
        let batch;
        if (s.phase === "camp") {
          const wounded = allMembers(s)
            .filter((c) => c.hp < c.maxHp)
            .sort((a, b) => a.hp - b.hp);
          batch = [
            s.journey.healingRemaining && wounded.length
              ? { type: "CAMP_HEAL", cardId: wounded[0].id }
              : { type: "LEAVE_CAMP" },
          ];
        } else if (s.phase === "route-choice")
          batch = [
            {
              type: "CHOOSE_ROUTE",
              regionId:
                s.region.index === 1
                  ? branch
                  : s.region.index === 2
                    ? (process.env.MIDDLE ??
                      (branch === "marsh" ? "oasis" : "ruins"))
                    : s.region.index === 3
                      ? "highlands"
                      : "canaan",
            },
          ];
        else if (s.decision)
          batch = [
            {
              type: "CHOOSE_DECISION",
              decisionId: s.decision.id,
              optionId: s.decision.options[0].id,
            },
          ];
        else batch = plan(session.engine, s, process.env.POLICY ?? "balanced");
        for (const c of batch) {
          const r = session.send(c);
          if (r.error)
            throw Error(
              JSON.stringify({ seed, banner, branch, c, error: r.error }),
            );
          commands++;
          const cards = locations(r.state, { includeBurned: true }).flatMap(
            (l) => l.cards,
          );
          if (
            cards.length !== r.state.cardCount ||
            new Set(cards.map((c) => c.id)).size !== r.state.cardCount
          )
            throw Error("Card conservation");
        }
      }
      const state = session.getState();
      const saved = JSON.parse(JSON.stringify(session.exportSave())),
        probe = new JourneySession();
      probe.restore(saved);
      if (JSON.stringify(probe.getState()) !== JSON.stringify(state))
        throw Error("Replay mismatch");
      runs.push({
        seed,
        banner,
        branch,
        phase: state.phase,
        region: state.region.index,
        turns:
          state.journey.totalTurns + (state.phase === "lost" ? state.turn : 0),
        supplies: state.resources.supplies,
        commands,
        save: saved,
      });
    }
if (process.argv[2])
  fs.writeFileSync(process.argv[2], JSON.stringify({ runs }, null, 2));
console.log(JSON.stringify(runs.map(({ save, ...summary }) => summary)));
