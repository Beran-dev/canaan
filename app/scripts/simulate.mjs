import { createRun } from "../src/domain/run.js";
import { dispatch } from "../src/domain/commands.js";
import { allCards } from "../src/domain/deck.js";
import { progress } from "../src/domain/objectives.js";
import { powerUnavailableReason } from "../src/domain/powers.js";
const seeds = Number(process.argv[2] ?? 100),
  rows = [];
for (const reward of ["draw", "reduce-main"])
  for (let seed = 1; seed <= seeds; seed++) {
    let s = createRun(seed),
      turns = 0,
      commands = 0;
    const send = (cmd) => {
      const r = dispatch(s, cmd);
      if (r.error) throw Error(r.error);
      s = r.state;
      commands++;
      const cards = allCards(s);
      if (cards.length !== 17 || new Set(cards.map((c) => c.id)).size !== 17)
        throw Error("Conservation violated");
    };
    while (!["won", "lost"].includes(s.phase) && turns < 150) {
      if (s.phase === "between-levels") {
        send({ type: "CONTINUE" });
        continue;
      }
      if (s.phase === "rewards") {
        send({ type: "CHOOSE_REWARD", choice: reward });
        continue;
      }
      for (let i = 0; i < 20; i++) {
        const c = s.hand.find(
          (c) =>
            c.type === "power" &&
            c.effect.action !== "boost-domain" &&
            !powerUnavailableReason(s, c),
        );
        if (!c) break;
        send({ type: "PLAY_POWER", cardId: c.id });
      }
      for (let i = 0; i < 15; i++) {
        const cards = s.hand.filter((c) => c.type === "minion");
        if (!cards.length) break;
        const targets =
          s.completedSecondaryCount >= s.objectives[0].requiredSecondaryCount
            ? [s.objectives[0]]
            : s.objectives.slice(1);
        let best;
        for (const o of targets) {
          const need = o.condition.threshold - progress(o);
          if (need <= 0) continue;
          const value = (c) =>
            o.condition.mode === "sum-domain"
              ? c.domains[o.condition.domain]
              : o.condition.mode === "sum-hp"
                ? c.hp
                : o.condition.mode === "count-minions"
                  ? 1
                  : Object.values(c.domains).reduce((a, b) => a + b, 0);
          const sorted = cards
            .filter((c) => value(c) > 0)
            .sort((a, b) => value(b) - value(a));
          let total = 0,
            chosen = [];
          for (const c of sorted) {
            chosen.push(c);
            total += value(c);
            if (total >= need) break;
          }
          if (!chosen.length) continue;
          const score =
            (total >= need ? 100 : 0) +
            Math.min(1, total / need) * 10 -
            chosen.length -
            (o.effect?.type === "wound-random" && total < need ? 8 : 0);
          if (!best || score > best.score) best = { score, chosen, id: o.id };
        }
        if (!best) break;
        for (const c of best.chosen)
          send({ type: "ASSIGN", cardId: c.id, objectiveId: best.id });
      }
      for (const c of [...s.hand].filter(
        (c) => c.type === "power" && c.effect.action === "boost-domain",
      ))
        if (!powerUnavailableReason(s, c))
          send({ type: "PLAY_POWER", cardId: c.id });
      send({ type: "END_TURN" });
      turns++;
    }
    rows.push({ seed, reward, phase: s.phase, turns, commands });
  }
for (const reward of ["draw", "reduce-main"]) {
  const r = rows.filter((r) => r.reward === reward);
  console.log(
    JSON.stringify({
      reward,
      runs: r.length,
      wins: r.filter((r) => r.phase === "won").length,
      losses: r.filter((r) => r.phase === "lost").length,
      limits: r.filter((r) => !["won", "lost"].includes(r.phase)).length,
      meanTurns: r.reduce((s, r) => s + r.turns, 0) / r.length,
    }),
  );
}
