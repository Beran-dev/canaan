import fs from "node:fs";
const file = process.argv[2] ?? "profile-results.json",
  d = JSON.parse(fs.readFileSync(file));
const profiles = d.protocol.profiles;
const mean = (a, f) =>
  a.length ? a.reduce((n, x) => n + f(x), 0) / a.length : 0;
const round = (n) => Math.round(n * 100) / 100;
function summarize(a) {
  const wins = a.filter((r) => r.phase === "won");
  return {
    policyGood: a.reduce(
      (n, r) => n + (r.stats.advisedActions ?? r.stats.mediumGood ?? 0),
      0,
    ),
    policyRandom: a.reduce(
      (n, r) => n + (r.stats.randomActions ?? r.stats.mediumRandom ?? 0),
      0,
    ),
    lostRegions: a
      .filter((r) => r.phase === "lost")
      .reduce((n, r) => ((n[r.region] = (n[r.region] ?? 0) + 1), n), {}),
    n: a.length,
    wins: wins.length,
    losses: a.filter((r) => r.phase === "lost").length,
    limits: a.filter((r) => !["won", "lost"].includes(r.phase)).length,
    winPct: round((100 * wins.length) / a.length),
    meanTurns: round(mean(a, (r) => r.turns)),
    winTurns: round(mean(wins, (r) => r.turns)),
    meanHp: round(mean(a, (r) => r.hp)),
    meanFood: round(mean(a, (r) => r.supplies)),
    meanBurned: round(mean(a, (r) => r.burned)),
    famines: a.reduce((n, r) => n + r.stats.famines, 0),
    damage: round(mean(a, (r) => r.stats.damage)),
    campHealing: round(mean(a, (r) => r.stats.campHealing)),
    healing: round(mean(a, (r) => r.stats.healing)),
    objectives: round(mean(a, (r) => r.stats.completed)),
    idleTurns: round(mean(a, (r) => r.stats.idleTurns)),
    reasons: a.reduce(
      (n, r) => (
        (n[r.reason ?? r.phase] = (n[r.reason ?? r.phase] ?? 0) + 1),
        n
      ),
      {},
    ),
  };
}
const summary = {
  cells: d.cells.length,
  overall: {},
  routes: {},
  banners: {},
  objectives: {},
  regions: {},
};
for (const p of profiles) {
  summary.overall[p] = summarize(d.cells.map((c) => c.selected[p]));
  summary.objectives[p] = {};
  summary.regions[p] = {};
  for (const c of d.cells) {
    const r = c.selected[p];
    for (const [k, o] of Object.entries(r.objectives)) {
      const q = (summary.objectives[p][k] ??= {
        title: o.title,
        occupiedTurns: 0,
        completed: 0,
        damage: 0,
      });
      for (const f of ["occupiedTurns", "completed", "damage"]) q[f] += o[f];
    }
    for (const region of r.regions) {
      const q = (summary.regions[p][region.id] ??= {
        n: 0,
        turns: 0,
        hp: 0,
        food: 0,
      });
      q.n++;
      q.turns += region.turns;
      q.hp += region.hp;
      q.food += region.supplies;
    }
  }
}
for (const branch of ["marsh", "pass"])
  for (const middle of ["oasis", "ruins"]) {
    const key = branch + " → " + middle;
    summary.routes[key] = {};
    for (const p of profiles)
      summary.routes[key][p] = summarize(
        d.cells
          .filter((c) => c.route[0] === branch && c.route[1] === middle)
          .map((c) => c.selected[p]),
      );
  }
for (const b of ["builders", "watchers", "conquerors"]) {
  summary.banners[b] = {};
  for (const p of profiles)
    summary.banners[b][p] = summarize(
      d.cells.filter((c) => c.banner === b).map((c) => c.selected[p]),
    );
}
fs.writeFileSync(
  process.argv[3] ?? "profile-summary.json",
  JSON.stringify(summary, null, 2),
);
console.log(JSON.stringify(summary.overall));
