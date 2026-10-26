# Canaan — Ajout du joueur moyen à 50 %

25 octobre 2026. Complément à simulations_profils_2026-10-25.md. Aucune règle modifiée.

## Profil et protocole

Pour chaque action atomique en préparation, choix de récompense ou camp : un nouveau tirage indépendant à 50 % choisit la première action recommandée par le bon joueur ; sinon une action légale est tirée uniformément au sort. Le plan est recalculé après chaque action : les combinaisons du bon joueur ne sont pas protégées contre l'erreur suivante. Le hasard peut parfois choisir lui aussi une bonne action ; « 50 % » décrit le mécanisme de sélection, pas un taux exact de décisions objectivement correctes. Le générateur du comportement est séparé de celui du jeu.

Mêmes 60 situations que la campagne précédente : cinq graines, trois caravanes, quatre parcours imposés. Les destinations sont exclues du tirage, afin de conserver les comparaisons à parcours égal. Les 180 anciens résultats de profils sont conservés ; seuls les 60 voyages du moyen sont nouveaux. Les répétitions avant embranchement et les cinq graines limitent l'indépendance de l'échantillon.

Branches du bon joueur : 3204/6346 (50.5 %). Branches aléatoires : 3142/6346. Tirages reproductibles. Conservation/unicité des cartes vérifiées à chaque commande ; chaque nouvelle sauvegarde a été rejouée et son statut, sa région et ses vivres finaux contrôlés.

## Comparaison

| Profil | Victoires | Tours moyens des victoires | Vivres finaux moyens | Famines totales |
|---|---:|---:|---:|---:|
| Oracle limité | 60/60 | 21.68 | 9.45 | 0 |
| Bon joueur | 60/60 | 22.23 | 9.13 | 0 |
| Joueur moyen (50 %) | 9/60 | 26.89 | 6.43 | 4 |
| Aléatoire | 0/60 | — | 4.47 | 0 |

Les ressources finales des perdants sont relevées à leur défaite : ne pas les comparer directement aux réserves d'un voyage gagné. Le « parfait » reste un oracle choisissant le meilleur résultat de trois heuristiques, sans preuve d'optimalité globale.

Moyen : 17.5 tours avant fin de partie en moyenne ; étape finale moyenne 2.85 ; 12.32 secondaires réussis ; 0.2 membres perdus définitivement et 16.05 PV restants en moyenne. Arrêts au plafond : 0.

Issues du moyen :

- won : 9
- blocked : 50
- disappeared : 1

Répartition de ses défaites :

- Étape 1 : 20 défaites
- Étape 2 : 12 défaites
- Étape 3 : 3 défaites
- Étape 4 : 7 défaites
- Étape 5 : 9 défaites

| Parcours | Victoires du moyen | Tours des victoires | Tours avant fin, toutes issues |
|---|---:|---:|---:|
| marsh → oasis | 2/15 | 27.5 | 19.33 |
| marsh → ruins | 3/15 | 24.67 | 16.27 |
| pass → oasis | 2/15 | 27.5 | 17.33 |
| pass → ruins | 2/15 | 29 | 17.07 |

| Caravane | Victoires du moyen | Tours avant fin, toutes issues |
|---|---:|---:|
| builders | 1/20 | 14.5 |
| watchers | 7/20 | 21.1 |
| conquerors | 1/20 | 16.9 |

## Points forts

- Ce profil atteint en moyenne l'étape 2.85, contre la première région pour l'aléatoire de référence : des décisions pertinentes ouvrent des possibilités de progression.
- 9 victoires documentent une tolérance à certaines erreurs ; ses 4 famines font apparaître une pression de survie absente des parties du bon joueur.
- La comparaison montre un gradient de résultats entre hasard pur et planification systématique. Elle reste une mesure de bots, pas de joueurs humains ni de plaisir.

## Points durs et implications

- Les erreurs peuvent rompre une combinaison et immobiliser durablement des membres. Le taux de défaite du moyen doit être lu avec ses causes et son stade d'échec, sans attribuer toutes les pertes à la famine.
- Le choix aléatoire peut viser un objectif manifestement inadapté, quitter un camp sans soins ou refuser un gain utile. Ce profil est plus sévère qu'un humain qui fait une erreur plausible une fois sur deux.
- La recommandation précédente de réduire les soins/vivres de camp doit donc être testée avec ce profil, plutôt qu'appliquée directement : durcir la survie pourrait augmenter surtout les échecs des joueurs déjà en difficulté.
- Priorité proposée : mieux montrer les conséquences d'une affectation et les membres nécessaires pour terminer un groupe ; conserver l'irréversibilité validée. Ensuite comparer des erreurs plausibles (mauvaise priorité ou choix sous-optimal), puis tester avec un humain avant de régler la difficulté.

## Reproduction et fichiers

Depuis app/ : node scripts/add-medium-profile.mjs, puis node scripts/summarize-profiles.mjs ../work/simulations/2026-10-25/profile-results-four.json ../work/simulations/2026-10-25/profile-summary-four.json, puis node scripts/report-medium-profile.mjs.

Le script d'ajout reprend les cas déjà terminés dans son fichier cible. profile-results-four.json conserve les commandes des quatre profils ; profile-summary-four.json contient les agrégats. La campagne complète compare-profiles.mjs inclut aussi désormais le profil moyen.
