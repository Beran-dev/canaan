import fs from "node:fs";
const dir = "../work/simulations/2026-10-25/";
const d = JSON.parse(fs.readFileSync(dir + "profile-results-four.json"));
const s = JSON.parse(fs.readFileSync(dir + "profile-summary-four.json"));
if (d.protocol.profileVersion === 2)
  throw Error("Use report-player-profiles.mjs for profile version 2");
const m = s.overall.medium,
  mean = (a, f) => a.reduce((n, x) => n + f(x), 0) / a.length;
const p = ["perfect", "good", "medium", "random"],
  names = {
    perfect: "Oracle limité",
    good: "Bon joueur",
    medium: "Joueur moyen (50 %)",
    random: "Aléatoire",
  };
const a = d.cells.map((c) => c.selected.medium),
  total = m.policyGood + m.policyRandom;
const table = p
  .map((k) => {
    const x = s.overall[k];
    return `| ${names[k]} | ${x.wins}/${x.n} | ${x.winTurns || "—"} | ${x.meanFood} | ${x.famines} |`;
  })
  .join("\n");
const routes = Object.entries(s.routes)
  .map(
    ([k, v]) =>
      `| ${k} | ${v.medium.wins}/${v.medium.n} | ${v.medium.winTurns || "—"} | ${v.medium.meanTurns} |`,
  )
  .join("\n");
const banners = Object.entries(s.banners)
  .map(
    ([k, v]) =>
      `| ${k} | ${v.medium.wins}/${v.medium.n} | ${v.medium.meanTurns} |`,
  )
  .join("\n");
const reasons = Object.entries(m.reasons)
  .map(([k, v]) => `- ${k} : ${v}`)
  .join("\n");
const regions = Object.entries(m.lostRegions)
  .map(([k, v]) => `- Étape ${k} : ${v} défaites`)
  .join("\n");
const text = `# Canaan — Ajout du joueur moyen à 50 %

25 octobre 2026. Complément à simulations_profils_2026-10-25.md. Aucune règle modifiée.

## Profil et protocole

Pour chaque action atomique en préparation, choix de récompense ou camp : un nouveau tirage indépendant à 50 % choisit la première action recommandée par le bon joueur ; sinon une action légale est tirée uniformément au sort. Le plan est recalculé après chaque action : les combinaisons du bon joueur ne sont pas protégées contre l'erreur suivante. Le hasard peut parfois choisir lui aussi une bonne action ; « 50 % » décrit le mécanisme de sélection, pas un taux exact de décisions objectivement correctes. Le générateur du comportement est séparé de celui du jeu.

Mêmes 60 situations que la campagne précédente : cinq graines, trois caravanes, quatre parcours imposés. Les destinations sont exclues du tirage, afin de conserver les comparaisons à parcours égal. Les 180 anciens résultats de profils sont conservés ; seuls les 60 voyages du moyen sont nouveaux. Les répétitions avant embranchement et les cinq graines limitent l'indépendance de l'échantillon.

Branches du bon joueur : ${m.policyGood}/${total} (${((100 * m.policyGood) / total).toFixed(1)} %). Branches aléatoires : ${m.policyRandom}/${total}. Tirages reproductibles. Conservation/unicité des cartes vérifiées à chaque commande ; chaque nouvelle sauvegarde a été rejouée et son statut, sa région et ses vivres finaux contrôlés.

## Comparaison

| Profil | Victoires | Tours moyens des victoires | Vivres finaux moyens | Famines totales |
|---|---:|---:|---:|---:|
${table}

Les ressources finales des perdants sont relevées à leur défaite : ne pas les comparer directement aux réserves d'un voyage gagné. Le « parfait » reste un oracle choisissant le meilleur résultat de trois heuristiques, sans preuve d'optimalité globale.

Moyen : ${m.meanTurns} tours avant fin de partie en moyenne ; étape finale moyenne ${mean(a, (r) => r.region).toFixed(2)} ; ${m.objectives} secondaires réussis ; ${m.meanBurned} membres perdus définitivement et ${m.meanHp} PV restants en moyenne. Arrêts au plafond : ${m.limits}.

Issues du moyen :

${reasons}

Répartition de ses défaites :

${regions}

| Parcours | Victoires du moyen | Tours des victoires | Tours avant fin, toutes issues |
|---|---:|---:|---:|
${routes}

| Caravane | Victoires du moyen | Tours avant fin, toutes issues |
|---|---:|---:|
${banners}

## Points forts

- Ce profil atteint en moyenne l'étape ${mean(a, (r) => r.region).toFixed(2)}, contre la première région pour l'aléatoire de référence : des décisions pertinentes ouvrent des possibilités de progression.
- ${m.wins} victoires documentent une tolérance à certaines erreurs ; ses ${m.famines} famines font apparaître une pression de survie absente des parties du bon joueur.
- La comparaison montre un gradient de résultats entre hasard pur et planification systématique. Elle reste une mesure de bots, pas de joueurs humains ni de plaisir.

## Points durs et implications

- Les erreurs peuvent rompre une combinaison et immobiliser durablement des membres. Le taux de défaite du moyen doit être lu avec ses causes et son stade d'échec, sans attribuer toutes les pertes à la famine.
- Le choix aléatoire peut viser un objectif manifestement inadapté, quitter un camp sans soins ou refuser un gain utile. Ce profil est plus sévère qu'un humain qui fait une erreur plausible une fois sur deux.
- La recommandation précédente de réduire les soins/vivres de camp doit donc être testée avec ce profil, plutôt qu'appliquée directement : durcir la survie pourrait augmenter surtout les échecs des joueurs déjà en difficulté.
- Priorité proposée : mieux montrer les conséquences d'une affectation et les membres nécessaires pour terminer un groupe ; conserver l'irréversibilité validée. Ensuite comparer des erreurs plausibles (mauvaise priorité ou choix sous-optimal), puis tester avec un humain avant de régler la difficulté.

## Reproduction et fichiers

Depuis app/ : node scripts/add-medium-profile.mjs, puis node scripts/summarize-profiles.mjs ../work/simulations/2026-10-25/profile-results-four.json ../work/simulations/2026-10-25/profile-summary-four.json, puis node scripts/report-medium-profile.mjs.

Le script d'ajout reprend les cas déjà terminés dans son fichier cible. profile-results-four.json conserve les commandes des quatre profils ; profile-summary-four.json contient les agrégats. La campagne complète compare-profiles.mjs inclut aussi désormais le profil moyen.
`;
fs.writeFileSync("../plans/simulations_joueur_moyen_2026-10-25.md", text);
console.log(JSON.stringify(m));
