import { CARAVANS } from "../src/content/v2/caravans.js";
import { createRegionEngine } from "../src/application/v2/createRegionEngine.js";
import { random } from "../src/domain/random.js";
import { locations } from "../src/domain/v2/zones.js";
const report = {
  runs: 0,
  completed: 0,
  lost: 0,
  limits: 0,
  commands: 0,
  decisions: 0,
};
for (let seed = 1; seed <= 100; seed++) {
  const e = createRegionEngine();
  let state = e.createRun({
      seed,
      banner: CARAVANS[(seed - 1) % CARAVANS.length].id,
    }),
    steps = 0,
    policy = { rng: seed };
  while (!["lost", "region-complete"].includes(state.phase) && steps++ < 180) {
    let commands;
    if (state.decision) {
      commands = state.decision.options.map((o) => ({
        type: "CHOOSE_DECISION",
        decisionId: state.decision.id,
        optionId: o.id,
      }));
      report.decisions++;
    } else {
      const active = state.objectives.filter((o) => o.status === "active");
      commands = [{ type: "END_TURN" }];
      for (const c of state.zones.hand) {
        if (c.type === "minion")
          commands.push(
            ...active.map((o) => ({
              type: "ASSIGN",
              cardId: c.id,
              objectiveId: o.id,
            })),
          );
        else if (c.commandCost <= state.resources.command) {
          if (
            ["boost", "heal-objective", "shield-objective"].includes(
              c.effects[0].type,
            )
          )
            commands.push(
              ...active
                .filter(
                  (o) =>
                    o.attached.length &&
                    (c.effects[0].type !== "heal-objective" ||
                      o.attached.some((m) => m.hp < m.maxHp)),
                )
                .map((o) => ({
                  type: "PLAY_POWER",
                  cardId: c.id,
                  objectiveId: o.id,
                })),
            );
          else if (
            c.effects[0].type !== "recall" ||
            state.zones.discard.some((m) => m.type === "minion")
          )
            commands.push({ type: "PLAY_POWER", cardId: c.id });
        }
      }
      commands.push(
        ...active
          .filter(
            (o) =>
              o.payment && !o.paid && state.resources.supplies >= o.payment,
          )
          .map((o) => ({ type: "PAY_OBJECTIVE", objectiveId: o.id })),
      );
      if (random(policy) < 0.3) commands = [{ type: "END_TURN" }];
    }
    const command = commands[Math.floor(random(policy) * commands.length)],
      r = e.dispatch(state, command);
    if (r.error) throw Error(JSON.stringify({ seed, command, error: r.error }));
    state = r.state;
    report.commands++;
    const cards = locations(state, { includeBurned: true }).flatMap(
      (l) => l.cards,
    );
    if (
      cards.length !== r.state.cardCount ||
      new Set(cards.map((c) => c.id)).size !== r.state.cardCount
    )
      throw Error("Card conservation");
    state = JSON.parse(JSON.stringify(state));
  }
  report.runs++;
  if (state.phase === "lost") report.lost++;
  else if (state.phase === "region-complete") report.completed++;
  else report.limits++;
}
console.log(JSON.stringify(report));
