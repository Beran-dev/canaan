import fs from "node:fs";
import { PLAYER_PROFILES } from "./lib/player-profiles.mjs";
const source =
  process.argv[2] ?? "../work/simulations/2026-10-25/profile-results-v2.json";
const target = process.argv[3] ?? "../plans/simulations_profils_v2.md";
const d = JSON.parse(fs.readFileSync(source));
if (d.protocol.profileVersion !== 2)
  throw Error("Use versioned profiles or expand-player-profiles.mjs first");
const rows = Object.entries(PLAYER_PROFILES).map(([id, p]) => {
  const a = d.cells.map((c) => c.selected[id]).filter(Boolean),
    wins = a.filter((r) => r.phase === "won");
  const advised = a.reduce((n, r) => n + (r.stats.advisedActions ?? 0), 0),
    chaos = a.reduce((n, r) => n + (r.stats.randomActions ?? 0), 0);
  return `| ${p.label} | ${p.adviceProbability === null ? "Oracle" : p.adviceProbability === 2 / 3 ? "2/3" : p.adviceProbability === 3 / 4 ? "3/4" : p.adviceProbability === 1 / 2 ? "1/2" : p.adviceProbability ? "100 %" : "0 %"} | ${wins.length}/${a.length} | ${wins.length ? (wins.reduce((n, r) => n + r.turns, 0) / wins.length).toFixed(2) : "—"} | ${advised + chaos ? ((100 * advised) / (advised + chaos)).toFixed(1) + " %" : "—"} |`;
});
fs.writeFileSync(
  target,
  `# Comparaison des profils — nomenclature v2\n\n${d.cells.length} situations par profil au maximum. ${d.protocol.sampleLimit ? "ÉCHANTILLON TECHNIQUE LIMITÉ : aucune conclusion d’équilibrage." : "Graines, caravanes et parcours identiques."}\n\n| Profil | Probabilité conseillée | Victoires / cas terminés | Tours des victoires | Branche conseillée observée |\n|---|---:|---:|---:|---:|\n${rows.join("\n")}\n\nLa probabilité est tirée à chaque action, hors choix des routes imposées. La branche aléatoire peut aussi produire une bonne action. Excellent utilise l’heuristique antérieurement nommée bon ; médiocre reprend exactement l’ancien moyen à 1/2. L’oracle reste le meilleur de trois stratégies, sans optimalité garantie. Les anciens rapports conservent leurs noms historiques ; ne pas interpréter leurs clés good et medium avec cette nouvelle nomenclature. Aucun changement du jeu.\n`,
);
console.log(target);
