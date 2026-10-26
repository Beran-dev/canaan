# Profils du simulateur — nomenclature v2

25 octobre 2026. Cette nomenclature remplace les noms des premières campagnes ; elle ne modifie pas les règles de jeu.

| Identifiant | Nom | Probabilité d’utiliser le conseil de la stratégie excellente |
|---|---|---:|
| perfect | Oracle limité | Meilleur résultat de trois stratégies, pas d’optimalité garantie |
| excellent | Excellent | 100 % (ancien bon joueur) |
| good | Bon | 3/4 |
| medium | Moyen | 2/3 |
| mediocre | Médiocre | 1/2 (ancien joueur moyen) |
| random | Aléatoire | 0 % |

Pour les profils mixtes, un nouveau tirage intervient à chaque action atomique de préparation, décision de récompense ou action de camp. En cas de branche conseillée, on prend la première commande du plan excellent et on recalcule ensuite. Sinon on choisit uniformément une action légale. La branche aléatoire peut produire elle aussi une bonne action : ces proportions ne sont pas des pourcentages de choix objectivement corrects. Le hasard du comportement est distinct de celui du jeu. Les routes restent imposées pour comparer les mêmes scénarios.

Les compteurs advisedActions / randomActions permettent de publier les proportions observées. Les clés des profils sont versionnées (protocol.profileVersion = 2) pour ne pas confondre les anciens good=100 % / medium=50 % avec les nouveaux good=75 % / medium=2/3. Les rapports historiques conservent leurs noms et chiffres d’époque.

## Commandes depuis app/

- Campagne intégrale sur les six profils : node scripts/compare-profiles.mjs profile-results-v2.json
- Reprendre les résultats historiques et ne simuler que les profils manquants : node scripts/expand-player-profiles.mjs
- Agréger : node scripts/summarize-profiles.mjs ../work/simulations/2026-10-25/profile-results-v2.json ../work/simulations/2026-10-25/profile-summary-v2.json
- Rapport avec les nouveaux noms : node scripts/report-player-profiles.mjs

L’expansion conserve les commandes de l’ancien bon sous excellent et de l’ancien moyen sous mediocre. Les nouveaux good et medium sont effectivement simulés, jamais obtenus par simple renommage. Le script reprend les cellules déjà terminées ; une écriture temporaire puis renommage protège les points de reprise. L’ancien point d’entrée add-medium-profile.mjs redirige vers cette expansion.

Validation de cette modification : tests des seuils 1/2, 2/3 et 3/4, migration sans altération des commandes, déterminisme et légalité ; essai technique des deux nouveaux profils sur une situation commune avec sauvegarde rejouée. Cet essai limité (profiles-v2-smoke.json/.md) n’est pas une campagne d’équilibrage. Les taux historiques restent ceux de l’excellent et du médiocre ; aucun taux sur 60 cas n’est encore attribué au nouveau bon ou au nouveau moyen.
