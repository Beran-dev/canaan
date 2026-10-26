import fs from "node:fs";
import assert from "node:assert/strict";
import { createRegionEngine } from "../src/application/v2/createRegionEngine.js";
import { SIMULATION_DIFFICULTIES } from "./lib/simulation-difficulties.mjs";
import { PLAYER_PROFILES } from "./lib/player-profiles.mjs";
const source =
  process.argv[2] ??
  "../work/simulations/2026-10-25/difficulties-no-member-cap.json";
const d = JSON.parse(fs.readFileSync(source));
assert.equal(d.runs.length, 720, "Incomplete benchmark");
const mean = (a, f) =>
  a.length ? a.reduce((n, r) => n + f(r), 0) / a.length : null;
const matrix = {};
for (const profile of d.protocol.profiles) {
  matrix[profile] = {};
  for (const difficulty of Object.keys(SIMULATION_DIFFICULTIES)) {
    const a = d.runs.filter(
        (r) => r.profile === profile && r.difficulty === difficulty,
      ),
      defeats = a.filter((r) => r.phase === "lost"),
      wins = a.filter((r) => r.phase === "won");
    assert.equal(a.length, 60);
    matrix[profile][difficulty] = {
      n: a.length,
      wins: wins.length,
      winRate: (100 * wins.length) / a.length,
      defeats: defeats.length,
      defeatProgress: mean(defeats, (r) => r.progress),
      allProgress: mean(a, (r) => r.progress),
      turnsWon: mean(wins, (r) => r.turns),
      famine: a.reduce((n, r) => n + r.famine, 0),
      meanBurned: mean(a, (r) => r.burned),
      limits: a.filter((r) => !["won", "lost"].includes(r.phase)).length,
      reasons: defeats.reduce(
        (n, r) => ((n[r.reason] = (n[r.reason] ?? 0) + 1), n),
        {},
      ),
    };
    // Representative full replay with ordinary defensive reads and presentation snapshots.
    const { label, ...camp } = SIMULATION_DIFFICULTIES[difficulty];
    const full = createRegionEngine({ journey: true, camp }),
      fast = createRegionEngine({
        journey: true,
        camp,
        captureSnapshots: false,
        protectEvaluationInputs: false,
      });
    const r = a[0];
    assert(
      a.every((run) => run.rulesetId === full.createRun(run.options).rulesetId),
      "Historical rules differ: report must use the engine version of its data",
    );
    assert.deepEqual(
      full.replay(full.createRun(r.options), r.commands),
      fast.replay(fast.createRun(r.options), r.commands),
    );
  }
}
const fmt = (n) => (n === null ? "—" : n.toFixed(1).replace(".", ",") + " %");
const rows = (field) =>
  d.protocol.profiles
    .map(
      (id) =>
        "| " +
        PLAYER_PROFILES[id].label +
        " | " +
        Object.keys(SIMULATION_DIFFICULTIES)
          .map((k) => fmt(matrix[id][k][field]))
          .join(" | ") +
        " |",
    )
    .join("\n");
let report = `# Canaan — Quatre profils et trois difficultés\n\n25 octobre 2026. 720 nouvelles simulations : cinq graines × trois caravanes × quatre parcours × quatre profils × trois difficultés. Chaque cellule contient 60 parties.\n\n## Réglages\n\n- Normal : 4 soins et +3 vivres au camp.\n- Difficile : 2 soins et +1 vivre au camp.\n- Très difficile : aucun soin distribuable ni vivre au camp.\n- Récompenses des objectifs, vivres initiaux et récupération régionale des épuisés à 1 PV inchangés. La dernière règle distingue récupération et soins ; aucun mode ne ressuscite les morts de famine.\n\n## Avancement moyen avant défaite\n\nMoyenne calculée uniquement sur les parties perdues : 20 % par région complètement franchie, aucune fraction de l'objectif en cours. Mort dans les Salines = 0 % ; mort aux portes de Canaan = 80 %. Une victoire atteint 100 %, mais est exclue de ce tableau. « — » signifie aucune défaite dans l'échantillon.\n\n| Profil | Normal | Difficile | Très difficile |\n|---|---:|---:|---:|\n${rows("defeatProgress")}\n\n## Taux de victoire\n\n| Profil | Normal | Difficile | Très difficile |\n|---|---:|---:|---:|\n${rows("winRate")}\n\n## Avancement moyen de toutes les parties\n\nCette autre moyenne compte les victoires à 100 %. Elle permet de ne pas comparer directement des sous-groupes de perdants différents.\n\n| Profil | Normal | Difficile | Très difficile |\n|---|---:|---:|---:|\n${rows("allProgress")}\n\n## Méthode et vérifications\n\nExcellent reprend l'ancienne stratégie conseillée ; bon suit son conseil avec probabilité 3/4, moyen 2/3, médiocre 1/2, à chaque action atomique (préparation, récompense, camp). Sinon une action légale est tirée uniformément, parfois bonne elle aussi. Les routes sont imposées. Les graines de comportement et du jeu sont séparées. Ces bots ne représentent pas des compétences humaines mesurées.\n\nLes 720 séquences sont rejouées avec égalité complète de l'état final, RNG comprise ; conservation et unicité des cartes vérifiées après chaque commande. Pour accélérer, le simulateur omet les instantanés de présentation et les copies défensives des lectures de conditions connues pures ; les protections restent actives par défaut dans le jeu. Douze voyages représentatifs (un par cellule) sont aussi rejoués avec le moteur ordinaire et comparés exactement. Aucun arrêt au plafond n'est compté comme défaite.\n\nLes cinq graines, les bannières partageant les mêmes cartes et les parcours ne divergeant qu'après la première région produisent des résultats corrélés : les 60 cas d'une cellule ne sont pas 60 tirages indépendants. Une moyenne avant défaite plus élevée dans un mode dur peut simplement signifier que certaines anciennes victoires deviennent des défaites tardives. Les taux de victoire sont donc indispensables pour lire le premier tableau. Aucune durée humaine ou appréciation de ludicité n'est mesurée.\n`;
report +=
  "\n## Catalogue de cette campagne\n\nRègles : " +
  d.runs[0].rulesetId +
  ". Plafonds de participants retirés ; recrutement, talents de recrues et pouvoirs de soutien disponibles. Les chiffres des anciens rapports ne sont pas réutilisés.\n";
fs.writeFileSync(
  process.argv[3] ?? "../plans/simulations_mvp_actuel_2026-10-25.md",
  report,
);
fs.writeFileSync(
  "../work/simulations/2026-10-25/current-mvp-summary.json",
  JSON.stringify(matrix, null, 2),
);
console.log(JSON.stringify(matrix));
