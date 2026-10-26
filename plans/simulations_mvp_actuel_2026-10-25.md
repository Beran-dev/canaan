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
| Excellent | — | 80,0 % | 80,0 % |
| Bon | 80,0 % | 50,0 % | 64,7 % |
| Moyen | — | 73,3 % | 64,3 % |
| Médiocre | 42,8 % | 53,5 % | 58,8 % |

## Taux de victoire

| Profil | Normal | Difficile | Très difficile |
|---|---:|---:|---:|
| Excellent | 100,0 % | 98,3 % | 98,3 % |
| Bon | 98,3 % | 96,7 % | 71,7 % |
| Moyen | 100,0 % | 95,0 % | 53,3 % |
| Médiocre | 51,7 % | 28,3 % | 13,3 % |

## Avancement moyen de toutes les parties

Cette autre moyenne compte les victoires à 100 %. Elle permet de ne pas comparer directement des sous-groupes de perdants différents.

| Profil | Normal | Difficile | Très difficile |
|---|---:|---:|---:|
| Excellent | 100,0 % | 99,7 % | 99,7 % |
| Bon | 99,7 % | 98,3 % | 90,0 % |
| Moyen | 100,0 % | 98,7 % | 83,3 % |
| Médiocre | 72,3 % | 66,7 % | 64,3 % |

## Méthode et vérifications

Excellent reprend l'ancienne stratégie conseillée ; bon suit son conseil avec probabilité 3/4, moyen 2/3, médiocre 1/2, à chaque action atomique (préparation, récompense, camp). Sinon une action légale est tirée uniformément, parfois bonne elle aussi. Les routes sont imposées. Les graines de comportement et du jeu sont séparées. Ces bots ne représentent pas des compétences humaines mesurées.

Les 720 séquences sont rejouées avec égalité complète de l'état final, RNG comprise ; conservation et unicité des cartes vérifiées après chaque commande. Pour accélérer, le simulateur omet les instantanés de présentation et les copies défensives des lectures de conditions connues pures ; les protections restent actives par défaut dans le jeu. Douze voyages représentatifs (un par cellule) sont aussi rejoués avec le moteur ordinaire et comparés exactement. Aucun arrêt au plafond n'est compté comme défaite.

Les cinq graines, les bannières partageant les mêmes cartes et les parcours ne divergeant qu'après la première région produisent des résultats corrélés : les 60 cas d'une cellule ne sont pas 60 tirages indépendants. Une moyenne avant défaite plus élevée dans un mode dur peut simplement signifier que certaines anciennes victoires deviennent des défaites tardives. Les taux de victoire sont donc indispensables pour lire le premier tableau. Aucune durée humaine ou appréciation de ludicité n'est mesurée.

## Catalogue de cette campagne

Règles : canaan.v2.journey.7. Plafonds de participants retirés ; recrutement, talents de recrues et pouvoirs de soutien disponibles. Les chiffres des anciens rapports ne sont pas réutilisés.

## Constats de cette version

- Le Normal est très permissif pour les profils excellent/bon/moyen (100 %, 98,3 %, 100 % de victoires), contre 51,7 % pour le médiocre. Ce ne sont pas des taux humains.
- Difficile : 98,3 %, 96,7 %, 95 %, 28,3 %. Très difficile : 98,3 %, 71,7 %, 53,3 %, 13,3 %, dans le même ordre. Le réglage Très difficile reste très accessible à l’heuristique excellente ; les noms des modes ne constituent pas une validation de leur difficulté ressentie.
- Sur les 177 défaites, 144 sont des blocages et 33 des disparitions. Le retrait des plafonds, les recrues et le soutien changent fortement la distribution ; cet essai combiné ne permet pas d’isoler la contribution de chaque changement.
- Une seule défaite du bon en Normal et aucune du moyen : leur ordre ponctuel ne prouve pas que le moyen est meilleur. Cinq graines et des trajectoires corrélées ne suffisent pas à classer précisément les profils.
- Le prochain ajustement doit porter sur les coûts/récompenses et l’usure après essais humains, plutôt que réintroduire les plafonds retirés ou changer silencieusement les budgets de camp validés.

## État de validation

147 tests réussis ; 133 modules vérifiés. Départ avec difficulté et graine saisies, reprise de difficulté, nouvelle graine automatique, bilan sur une défaite réelle, rejeu de la graine et soin par glisser-déposer vérifiés dans le navigateur sur un serveur de test séparé. Sélection et bilan testés aussi en cadre de 390 × 690 ; objectifs paginés à hauteur stable pour éviter les débordements. Aucune durée de partie ni ludicité humaine n’est mesurée.
