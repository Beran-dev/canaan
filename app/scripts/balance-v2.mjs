// Deterministic, limited tactical policies. Metrics are not human balance evidence.
import fs from "node:fs";
import { createRegionEngine } from "../src/application/v2/createRegionEngine.js";
import { CARAVANS } from "../src/content/v2/caravans.js";
import { domainValue, totalValue } from "../src/domain/v2/modifiers.js";
import { plan } from "./lib/v2-policy.mjs";
const count = Number(process.env.SEEDS ?? 6),
  runs = [];
for (const policy of ["balanced", "provisions", "economy"])
  for (const caravan of CARAVANS)
    for (
      let seed = Number(process.env.FIRST_SEED ?? 1);
      seed < Number(process.env.FIRST_SEED ?? 1) + count;
      seed++
    ) {
      const engine = createRegionEngine();
      let s = engine.createRun({ seed, banner: caravan.id }),
        commands = 0,
        completed = [],
        boosts = 0,
        commandLog = [];
      if (process.env.BASELINE === "1") {
        // Frozen pre-pass values, used only in this benchmark; never installed in the game.
        s.resources.supplies = s.config.suppliesStart = 9;
        s.objectives
          .find((o) => o.id === "main")
          .condition.rules.find((c) => c.type === "total").amount = 12;
        const granary = s.objectives.find((o) => o.id === "granary");
        granary.condition.amount = 6;
        granary.rewards[0].amount = 3;
        const bridge = s.objectives.find((o) => o.id === "bridge");
        bridge.condition.rules[0].amount = 4;
        bridge.condition.rules[1].amount = 3;
        s.objectives.find((o) => o.id === "stelae").condition.rules[0].amount =
          6;
        s.region.remaining.find(
          (o) => o.id === "spring",
        ).rewards[1].beforeTurn = 3;
        for (const card of [...s.zones.hand, ...s.zones.deck])
          if (card.type === "power" && card.effects[0].type === "boost")
            card.effects[0].amount = 2;
      }
      while (!["lost", "region-complete"].includes(s.phase) && commands < 160) {
        const batch = s.decision
          ? [
              {
                type: "CHOOSE_DECISION",
                decisionId: s.decision.id,
                optionId: s.decision.options[0].id,
              },
            ]
          : plan(engine, s, policy);
        for (const c of batch) {
          commandLog.push(c);
          const r = engine.dispatch(s, c);
          if (r.error)
            throw Error(JSON.stringify({ seed, policy, c, error: r.error }));
          completed.push(
            ...r.events
              .filter((e) => e.type === "objective-completed")
              .map((e) => e.objectiveId),
          );
          boosts += r.events.filter((e) => e.type === "boost").length;
          s = r.state;
          commands++;
        }
      }
      runs.push({
        seed,
        banner: caravan.id,
        policy,
        phase: s.phase,
        turns: s.turn,
        supplies: s.resources.supplies,
        famines: s.region.famineCount,
        completed,
        boostedMembers: boosts,
        commands,
        commandLog,
      });
    }
const groups = [];
for (const policy of ["balanced", "provisions", "economy"])
  for (const c of CARAVANS) {
    const rs = runs.filter((r) => r.policy === policy && r.banner === c.id),
      wins = rs.filter((r) => r.phase === "region-complete");
    groups.push({
      policy,
      banner: c.id,
      runs: rs.length,
      wins: wins.length,
      limits: rs.filter((r) => !["lost", "region-complete"].includes(r.phase))
        .length,
      winningTurns: wins.map((r) => r.turns),
      foodObjectives: rs.reduce(
        (n, r) =>
          n +
          r.completed.filter((id) => ["granary", "spring"].includes(id)).length,
        0,
      ),
    });
  }
const report = {
  note: "Limited deterministic policies, not a measure of player enjoyment or win rate.",
  groups,
  runs,
};
if (process.argv[2])
  fs.writeFileSync(process.argv[2], JSON.stringify(report, null, 2));
console.log(JSON.stringify(groups));
