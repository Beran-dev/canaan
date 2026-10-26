import fs from "node:fs";
const summary = JSON.parse(
  fs.readFileSync(process.argv[2] ?? "profile-summary.json"),
);
const data = JSON.parse(
  fs.readFileSync(process.argv[3] ?? "profile-results.json"),
);
if (data.protocol.profileVersion === 2)
  throw Error("Use report-player-profiles.mjs for profile version 2");
const names = {
  perfect: "« Parfait » : oracle de référence",
  good: "Bon joueur",
  random: "Purement aléatoire",
};
const profiles = ["perfect", "good", "random"];
const rows = profiles
  .map((p) => {
    const r = summary.overall[p];
    return `| ${names[p]} | ${r.wins}/${r.n} (${r.winPct} %) | ${r.winTurns || "—"} | ${r.meanFood} | ${r.meanHp} | ${r.famines} |`;
  })
  .join("\n");
const routeRows = Object.entries(summary.routes)
  .map(
    ([k, v]) =>
      `| ${k} | ${v.good.wins}/${v.good.n} | ${v.good.winTurns || "—"} | ${v.perfect.wins}/${v.perfect.n} | ${v.perfect.winTurns || "—"} |`,
  )
  .join("\n");
const bannerRows = Object.entries(summary.banners)
  .map(
    ([k, v]) =>
      `| ${k} | ${v.good.wins}/${v.good.n} | ${v.good.winTurns || "—"} | ${v.perfect.wins}/${v.perfect.n} | ${v.random.wins}/${v.random.n} |`,
  )
  .join("\n");
const objRows = Object.entries(summary.objectives.good)
  .sort((a, b) => b[1].occupiedTurns - a[1].occupiedTurns)
  .slice(0, 12)
  .map(
    ([k, o]) =>
      `| ${k.split(":")[0]} · ${o.title} | ${o.completed} | ${o.occupiedTurns} | ${o.damage} |`,
  )
  .join("\n");
const good = summary.overall.good,
  oracle = summary.overall.perfect,
  random = summary.overall.random;
const reasonText = Object.entries(random.reasons)
  .map(([k, v]) => `${k} : ${v}`)
  .join(", ");
const regionRows = Object.entries(summary.regions.good)
  .map(
    ([k, r]) =>
      `| ${k} | ${r.n} | ${(r.turns / r.n).toFixed(2)} | ${(r.hp / r.n).toFixed(2)} | ${(r.food / r.n).toFixed(2)} |`,
  )
  .join("\n");
const report = `# Canaan — Comparaison de trois profils de joueurs

Date : 25 octobre 2026. Règles inchangées pendant la campagne : journey.4, cinq étapes, main renouvelée, récupération après pioche, blessure globale du principal. Rapport généré depuis les résultats enregistrés.

## Protocole et limites

- ${summary.cells} situations : graines 1, 2, 7, 19 et 42 × trois caravanes × quatre parcours. Chaque profil reçoit les mêmes graines, caravanes et routes imposées. Les choix de trajet ne sont donc pas évalués comme décisions adaptatives.
- Bon joueur : heuristique existante, combinaisons de membres et renforcements pour atteindre les conditions, priorités préparatifs/vivres/principal, soins aux blessés et choix raisonnés des récompenses. Il ne regarde pas les futurs tirages ni les futures victimes. Ce programme n'est pas une mesure empirique de compétence humaine.
- « Parfait » : oracle qui connaît les résultats de trois stratégies prédéfinies (balanced, provisions, economy) et garde le meilleur. Classement : victoire, avancement, pertes définitives, épuisement, PV, puis tours. Il peut retenir un voyage plus long mais plus sain. Ce n'est ni une recherche exhaustive ni une preuve de stratégie optimale ; ses résultats sont une référence optimiste limitée à ce portefeuille. La stratégie du bon joueur en fait partie : la comparaison est volontairement asymétrique.
- Aléatoire : action tirée uniformément dans la liste légale, incluant fin de tour, affectations irréversibles, pouvoirs disponibles, soins de camp, départ du camp et refus des offres. Son générateur de choix est distinct de celui du jeu. Aucun réflexe de survie ni connaissance stratégique.
- ${summary.cells * 3} résultats de profils, issus de ${summary.cells * 4} trajectoires effectivement simulées (trois stratégies d'oracle, dont celle du bon joueur, et une aléatoire). Le meilleur résultat d'oracle est sélectionné, pas une quatrième trajectoire indépendante.
- Maximum 500 commandes par trajectoire ; arrêts de calcul distincts des défaites. Conservation et unicité des 17 cartes vérifiées après chaque commande. Pour les trois profils retenus, sauvegardes rejouées sans erreur et statut final contrôlé.
- Cinq graines seulement ; les résultats partageant une graine ou perdant avant un embranchement sont corrélés. Aucun intervalle statistique ni taux de victoire humain n'est déduit. Les taux ne démontrent ni ludicité ni rétention ; la durée en minutes n'est pas mesurée.

## Résultats globaux

| Profil | Victoires | Tours moyens des victoires | Vivres finaux moyens | PV finaux moyens | Famines totales |
|---|---:|---:|---:|---:|---:|
${rows}

Arrêts au plafond : oracle ${oracle.limits}, bon ${good.limits}, aléatoire ${random.limits}. Les vivres et PV finaux des profils perdants sont mesurés à leur défaite, et ne sont donc pas directement comparables à ceux d'un voyage terminé. Causes finales de l'aléatoire : ${reasonText}. Son nombre moyen de tours avant arrêt est ${random.meanTurns}.

## Parcours et caravanes

| Passage intermédiaire | Bon : victoires | Bon : tours gagnants | Oracle : victoires | Oracle : tours gagnants |
|---|---:|---:|---:|---:|
${routeRows}

| Caravane | Bon : victoires | Bon : tours gagnants | Oracle : victoires | Aléatoire : victoires |
|---|---:|---:|---:|---:|
${bannerRows}

Régions franchies par le bon joueur (les valeurs de sortie peuvent inclure le ravitaillement automatique du camp) :

| Région | Franchissements | Tours moyens | PV de sortie moyens | Vivres de sortie moyens |
|---|---:|---:|---:|---:|
${regionRows}

## Points forts observés

1. Le moteur supporte les trois comportements sans commande acceptée incohérente ni perte/duplication de carte. Les choix, les cinq régions et les sauvegardes restent exécutables dans ce protocole.
2. La planification fait une différence nette : le profil organisé réussit ${good.wins}/${good.n}, contre ${random.wins}/${random.n} pour l'aléatoire. Les objectifs demandent davantage que distribuer des membres sans lire leurs conditions.
3. Plusieurs chemins de victoire existent : les tableaux documentent chaque parcours et chaque caravane, avec des durées et états de sortie différents. Cela prouve leur accessibilité dans cet échantillon, pas que leurs choix sont équilibrés ou amusants.
4. Le renouvellement de main permet au joueur organisé de maintenir ses actions : ${good.objectives} objectifs secondaires accomplis en moyenne par voyage. Les récupérations et le recyclage ne créent pas de blocage technique dans ces essais.

## Points durs et risques de conception

1. **Survie trop peu contraignante pour le profil organisé.** Bon joueur : ${good.famines} famines, ${good.meanBurned} pertes définitives moyennes, ${good.meanFood} vivres moyens à la fin. Les cinq étapes ne suffisent pas ici à faire réellement fonctionner la famine comme risque central. L'oracle confirme la marge, mais n'apporte pas une preuve d'optimalité.
2. **Soins importants face aux blessures.** Le bon joueur subit ${good.damage} PV de dégâts par voyage, reçoit ${good.healing} PV de soins explicites, dont ${good.campHealing} soins de camp. La récupération automatique des épuisés à 1 PV s'ajoute à ces soins et n'est pas comptée dans cet indicateur. Hypothèse à tester : le camp et les récompenses effacent trop d'usure.
3. **Échec précoce de l'aléatoire par blocage.** Causes et tours figurent plus haut. Le profil aléatoire n'est pas un débutant réaliste : il ignore totalement les avertissements et les conditions. Cela suggère néanmoins de tester l'apprentissage des préparatifs et des engagements irréversibles avant de renforcer les dégâts ou d'ajouter des ressources.
4. **Écart de maîtrise à préciser.** L'oracle et le bon joueur sont proches ; un bon taux peut signaler une heuristique suffisante, pas une profondeur stratégique validée. Un futur profil débutant qui comprend les règles mais choisit mal ses priorités serait plus informatif que le hasard pur pour les tests d'accueil.
5. **Risque de rentabilité excessive des objectifs facultatifs.** Le nombre de secondaires terminés, les réserves finales et les soins indiquent que le profil organisé peut se réapprovisionner régulièrement. Vérifier les récompenses et le coût du temps avant d'augmenter uniformément les seuils.

Objectifs les plus occupés par le bon joueur :

| Région et objectif | Réussites | Tours occupés | Dégâts subis par leurs membres |
|---|---:|---:|---:|
${objRows}

Les tours occupés comptent les objectifs avec des membres au moment de terminer le tour. Les dégâts sont attribués à la position du membre au début de la commande ; ils peuvent inclure la pression globale et un déplacement ultérieur. Ils ne mesurent donc pas uniquement la menace locale. Un objectif peu réussi peut être volontairement évité : ce tableau ne suffit pas à le déclarer impossible ou mal équilibré.

## Prochaines expérimentations proposées

1. Comparer les mêmes graines et parcours en ne modifiant qu'un paramètre : soins de camp 4 → 2, puis séparément ravitaillement de camp +3 → +2. Ne pas cumuler immédiatement les deux durcissements.
2. Mesurer réussite, famines, pertes et état de sortie de chaque région ; conserver une possibilité de rattrapage par de vrais choix.
3. Ajouter un profil débutant cohérent et observer un humain sur les préparatifs et l'irréversibilité. Améliorer la lisibilité avant toute remise en cause de ces règles validées.
4. Introduire ensuite le recrutement comme arbitrage de ressources, plutôt qu'une source gratuite annulant les pertes.

Aucun équilibrage ni règle de jeu n'a été modifié pour cette campagne. Les propositions ci-dessus restent à tester et valider.

## Reproduction

Depuis app/ : node scripts/compare-profiles.mjs profile-results.json, puis node scripts/summarize-profiles.mjs profile-results.json profile-summary.json, puis node scripts/report-profiles.mjs profile-summary.json profile-results.json.

Les résultats complets contiennent les commandes rejouables et les trois stratégies candidates de l'oracle sous forme de résumés. Les métriques sont automatisées ; aucune écoute, durée humaine, appréciation de plaisir ou rétention n'a été mesurée.
`;
fs.writeFileSync(
  new URL("../../plans/simulations_profils_2026-10-25.md", import.meta.url),
  report,
);
console.log("Report written");
