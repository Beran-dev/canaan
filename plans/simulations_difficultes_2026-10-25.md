# Canaan — Quatre profils et trois difficultés

25 octobre 2026. 720 nouvelles simulations : cinq graines × trois caravanes × quatre parcours × quatre profils × trois difficultés. Chaque cellule contient 60 parties.

## Réglages

- Normal : 4 soins et +3 vivres au camp.
- Difficile : 2 soins et +1 vivre au camp.
- Très difficile : aucun soin distribuable ni vivre au camp.
- Récompenses des objectifs, vivres initiaux et récupération régionale des épuisés à 1 PV inchangés. La dernière règle distingue récupération et soins ; aucun mode ne ressuscite les morts de famine.

## Avancement moyen avant défaite

Moyenne calculée uniquement sur les parties perdues : 20 % par région complètement franchie, aucune fraction de l'objectif en cours. Mort dans les Salines = 0 % ; mort aux portes de Canaan = 80 %. Une victoire atteint 100 %, mais est exclue de ce tableau. « — » signifie aucune défaite dans l'échantillon.

| Profil | Normal | Difficile | Très difficile |
|---|---:|---:|---:|
| Excellent | — | — | 76,9 % |
| Bon | 68,3 % | 55,8 % | 69,7 % |
| Moyen | 34,4 % | 34,8 % | 48,1 % |
| Médiocre | 29,4 % | 37,0 % | 31,7 % |

## Taux de victoire

| Profil | Normal | Difficile | Très difficile |
|---|---:|---:|---:|
| Excellent | 100,0 % | 100,0 % | 78,3 % |
| Bon | 80,0 % | 68,3 % | 48,3 % |
| Moyen | 46,7 % | 30,0 % | 5,0 % |
| Médiocre | 15,0 % | 11,7 % | 3,3 % |

## Avancement moyen de toutes les parties

Cette autre moyenne compte les victoires à 100 %. Elle permet de ne pas comparer directement des sous-groupes de perdants différents.

| Profil | Normal | Difficile | Très difficile |
|---|---:|---:|---:|
| Excellent | 100,0 % | 100,0 % | 95,0 % |
| Bon | 93,7 % | 86,0 % | 84,3 % |
| Moyen | 65,0 % | 54,3 % | 50,7 % |
| Médiocre | 40,0 % | 44,3 % | 34,0 % |

## Méthode et vérifications

Excellent reprend l'ancienne stratégie conseillée ; bon suit son conseil avec probabilité 3/4, moyen 2/3, médiocre 1/2, à chaque action atomique (préparation, récompense, camp). Sinon une action légale est tirée uniformément, parfois bonne elle aussi. Les routes sont imposées. Les graines de comportement et du jeu sont séparées. Ces bots ne représentent pas des compétences humaines mesurées.

Les 720 séquences sont rejouées avec égalité complète de l'état final, RNG comprise ; conservation et unicité des cartes vérifiées après chaque commande. Pour accélérer, le simulateur omet les instantanés de présentation et les copies défensives des lectures de conditions connues pures ; les protections restent actives par défaut dans le jeu. Douze voyages représentatifs (un par cellule) sont aussi rejoués avec le moteur ordinaire et comparés exactement. Aucun arrêt au plafond n'est compté comme défaite.

Les cinq graines, les bannières partageant les mêmes cartes et les parcours ne divergeant qu'après la première région produisent des résultats corrélés : les 60 cas d'une cellule ne sont pas 60 tirages indépendants. Une moyenne avant défaite plus élevée dans un mode dur peut simplement signifier que certaines anciennes victoires deviennent des défaites tardives. Les taux de victoire sont donc indispensables pour lire le premier tableau. Aucune durée humaine ou appréciation de ludicité n'est mesurée.

## Lecture des résultats

- Normal : excellent 100 %, bon 80 %, moyen 46,7 %, médiocre 15 % de victoires. Cette distribution différencie les profils, sans être une mesure humaine de difficulté.
- Difficile : excellent toujours à 100 %, bon 68,3 %, moyen 30 %, médiocre 11,7 %. Les aides réduites pénalisent davantage les erreurs de gestion que la stratégie excellente.
- Très difficile : excellent 78,3 %, bon 48,3 %, moyen 5 %, médiocre 3,3 %. Le mode est très punitif sous le profil bon.
- Les blocages représentent 350 des 368 défaites ; la famine devient plus fréquente, mais les engagements irréversibles restent la principale issue terminale. Une partie classée bloquée peut avoir aussi subi la famine : cause finale et événements de survie sont distincts.
- Le médiocre a un avancement global légèrement supérieur en Difficile (44,3 %) à Normal (40 %) malgré moins de victoires. Les choix et le nombre de tirages du comportement changent avec l’état de la partie : ce résultat sur cinq graines ne prouve pas que le mode dur est plus facile.

Validation technique finale : 128 tests réussis, 123 modules contrôlés. Les modes sont testés via configuration du moteur ; leur sélection dans l’interface n’est pas ajoutée par cette campagne. Les paramètres et protections ordinaires restent actifs par défaut pour les parties existantes.

Reproduction depuis app/ : node scripts/compare-difficulties.mjs, puis node scripts/report-difficulties.mjs. Données et commandes complètes : work/simulations/2026-10-25/difficulties-v2.json ; agrégats : difficulties-summary.json.

## Statut après retrait des plafonds

Ces résultats restent ceux de journey.4, avec plafonds de participants. Le jeu passe ensuite à journey.5 sans plafonds : une nouvelle campagne est nécessaire pour mesurer les taux actuels. Les anciennes données ne doivent pas être réutilisées comme résultats de la nouvelle version.
