# Campagne — comparaison des trois difficultés

31 octobre 2026. Règles campaign.6-finale-dev ; politique campaign-playtest.1. [Protocole et extension](campagne-profils-protocole-2026-10-31.md), [pilote normal](campagne-profils-resultats-2026-10-31.md).

## Périmètre

60 nouvelles premières tentatives : 30 difficiles et 30 extrêmes, comparées aux 30 normales conservées. Même algorithme de décision : trois profils heuristiques, cinq héros, graines 42/137, trois bannières réparties et deux ordres de confrontation. Ni joueur optimal, ni taux aléatoire de mauvais coups ajouté. Aucun changement aux règles, aux héros ou au défaut connu du passif Eshara pendant cette comparaison.

La difficulté sauvegardée a été vérifiée à la création de l’état : normal 9 vivres/seuil initial 20, difficile 7/22, extrême 5/24. Le décalage de seuil +0/+2/+4 concerne les principaux de chaque chapitre ; les coups d’antagonistes ne sont pas multipliés. Preuve : app/work/campaign-profiles-2026-10-31-difficulty-settings.json.

## Victoires

| Profil | Normal | Difficile | Extrême |
| --- | ---: | ---: | ---: |
| Pressé | 10/10 | 9/10 | 8/10 |
| Prudent | 10/10 | 10/10 | 10/10 |
| Opportuniste | 6/10 | 6/10 | 4/10 |

Les 60 nouveaux cas donnent 47 victoires et 13 défaites. Toutes les défaites sont hero-dead, avec un coup fatal d’antagoniste ; cela n’exclut pas des blessures d’entrée ou locales antérieures. Aucune famine observée dans les 90 cas. Ce sont des résultats de bots sur dix conditions par profil, pas des taux humains.

## Durée et progression

Les tours moyens ci-dessous portent uniquement sur les victoires de chaque ligne. La progression moyenne inclut victoires et défaites ; elle compte les chapitres achevés, pas le chapitre où l’échec survient.

| Difficulté | Profil | Tours moyens des victoires | Chapitres moyens accomplis /12 |
| --- | --- | ---: | ---: |
| Normal | Pressé | 54.2 | 12 |
| Normal | Prudent | 61.5 | 12 |
| Normal | Opportuniste | 65.7 | 8.1 |
| Difficile | Pressé | 57 | 11.3 |
| Difficile | Prudent | 61.7 | 12 |
| Difficile | Opportuniste | 69.8 | 8 |
| Extrême | Pressé | 58 | 9.6 |
| Extrême | Prudent | 65.4 | 12 |
| Extrême | Opportuniste | 74.5 | 7.6 |

Pour éviter le biais des victoires survivantes, comparaison sur les mêmes scénarios gagnés aux trois niveaux :

| Profil | Scénarios communs | Normal | Difficile | Extrême |
| --- | ---: | ---: | ---: | ---: |
| Pressé | 8 | 54.4 | 56.3 | 58 |
| Prudent | 10 | 61.5 | 61.7 | 65.4 |
| Opportuniste | 3 | 64.7 | 69.7 | 75.3 |

## Détail des nouveaux échecs

| Niveau | Profil / héros / graine | Chapitre | Tour local | Chapitres achevés | Source du coup fatal |
| --- | --- | --- | ---: | ---: | --- |
| Difficile | Pressé / maira / 42 | pass-fortress | 4 | 5 | Le chef des assiégeants |
| Difficile | Opportuniste / maira / 42 | canaan-siege | 1 | 0 | Aram, maître de l’assaut |
| Difficile | Opportuniste / eshara / 42 | canaan-siege | 2 | 0 | Aram, maître de l’assaut |
| Difficile | Opportuniste / maira / 137 | sarel-flight | 3 | 1 | Sévra, à la tête des poursuivants |
| Difficile | Opportuniste / eshara / 137 | quarry-captives | 3 | 7 | Bérak, maître de la carrière |
| Extrême | Pressé / maira / 42 | canaan-siege | 2 | 0 | Aram, maître de l’assaut |
| Extrême | Opportuniste / maira / 42 | canaan-siege | 1 | 0 | Aram, maître de l’assaut |
| Extrême | Opportuniste / elem / 42 | canaan-lands | 2 | 10 | Sévra, au commandement des retranchements |
| Extrême | Pressé / eshara / 42 | canaan-siege | 3 | 0 | Aram, maître de l’assaut |
| Extrême | Opportuniste / eshara / 42 | canaan-siege | 2 | 0 | Aram, maître de l’assaut |
| Extrême | Opportuniste / maira / 137 | water-sanctuary | 2 | 6 | L’ange du bassin |
| Extrême | Opportuniste / eshara / 137 | pursuer-camp | 1 | 3 | Sévra et son état-major |
| Extrême | Opportuniste / tirsa / 137 | remat-crossing | 2 | 9 | La Veilleuse du col |

## Conditions appariées — Difficile

V : victoire et durée totale ; D : chapitres achevés avant l’échec.

| Héros | Graine | Bannière | Pressé | Prudent | Opportuniste |
| --- | ---: | --- | --- | --- | --- |
| maira | 42 | builders | D · 5/12 | V · 62 tours | D · 0/12 |
| elem | 42 | watchers | V · 61 tours | V · 63 tours | V · 70 tours |
| eshara | 42 | conquerors | V · 63 tours | V · 65 tours | D · 0/12 |
| hador | 42 | builders | V · 56 tours | V · 60 tours | V · 73 tours |
| tirsa | 42 | watchers | V · 52 tours | V · 62 tours | V · 72 tours |
| maira | 137 | watchers | V · 53 tours | V · 59 tours | D · 1/12 |
| elem | 137 | conquerors | V · 57 tours | V · 61 tours | V · 72 tours |
| eshara | 137 | builders | V · 59 tours | V · 61 tours | D · 7/12 |
| hador | 137 | watchers | V · 58 tours | V · 62 tours | V · 64 tours |
| tirsa | 137 | conquerors | V · 54 tours | V · 62 tours | V · 68 tours |

## Conditions appariées — Extrême

V : victoire et durée totale ; D : chapitres achevés avant l’échec.

| Héros | Graine | Bannière | Pressé | Prudent | Opportuniste |
| --- | ---: | --- | --- | --- | --- |
| maira | 42 | builders | D · 0/12 | V · 66 tours | D · 0/12 |
| elem | 42 | watchers | V · 57 tours | V · 65 tours | D · 10/12 |
| eshara | 42 | conquerors | D · 0/12 | V · 67 tours | D · 0/12 |
| hador | 42 | builders | V · 55 tours | V · 63 tours | V · 75 tours |
| tirsa | 42 | watchers | V · 62 tours | V · 66 tours | V · 72 tours |
| maira | 137 | watchers | V · 60 tours | V · 66 tours | D · 6/12 |
| elem | 137 | conquerors | V · 60 tours | V · 69 tours | V · 76 tours |
| eshara | 137 | builders | V · 59 tours | V · 61 tours | D · 3/12 |
| hador | 137 | watchers | V · 52 tours | V · 64 tours | V · 75 tours |
| tirsa | 137 | conquerors | V · 59 tours | V · 67 tours | D · 9/12 |

## Lecture

- La difficulté augmente le coût en temps sur les scénarios gagnés en commun et pénalise les héros exposés. Le pressé passe de 10 à 9 puis 8 victoires ; l’opportuniste de 6 à 6 puis 4.
- Le prudent termine ses trente cas sur les trois niveaux. Sa politique réserve systématiquement un héros à deux PV ou moins et neutralise davantage de commandements. Ce résultat signale une stratégie sûre dans cet échantillon ; il ne suffit pas à déclarer l’extrême trop facile pour un humain.
- L’absence totale de famine signifie que cette comparaison ne valide pas la sévérité de l’économie en situation de pénurie. Les nouveaux échecs proviennent des blessures héroïques, pas d’une famine observée.
- Les issues ne sont pas strictement monotones : opportuniste/Tirsa/42/Veilleurs échoue en normal mais réussit en difficile et en extrême. Les conditions plus hautes modifient ses affectations, pouvoirs et détours ; la même graine n’impose pas le même déroulement après des décisions différentes. Le total 6/10 identique normal/difficile cache donc un changement des cas gagnants.
- Les profils restent imparfaits : l’opportuniste prévoit mal certaines combinaisons entrée/pression/danger. Le défaut de couverture des renseignements d’Eshara reste présent, identique dans les niveaux. Ne pas compenser ces défauts en changeant immédiatement les nombres du jeu.

## Contrôles et preuves

60/60 rejeux supplémentaires identiques ; 13/13 restaurations de checkpoint vérifiées (zones, héros, RNG). Aucune commande invalide, aucun dépassement de la limite de 1600 commandes, aucune anomalie de conservation ni erreur de script dans les résultats. Les défaites restent des premières tentatives : pas de reprise complète comptée comme victoire. Les trois scripts ont été contrôlés syntaxiquement ; aucune suite moteur/UI relancée car le gameplay n’a pas changé. La sauvegarde utilisateur n’est pas utilisée.

Preuves : app/work/campaign-profiles-2026-10-31-hard/ et -extreme/ contiennent résultats, sauvegardes publiques, dernières commandes et agrégats par chapitre. Comparaison JSON : app/work/campaign-profiles-2026-10-31-difficulties-summary.json. Scripts : campaign-profile-playtest.mjs (argument hard/extreme), campaign-profile-report.mjs (même argument), campaign-difficulty-report.mjs depuis app/.

Limites : seulement deux graines ; bannière et ordre associés aux conditions, pas croisés indépendamment. Ni plaisir, ni rétention, ni durée réelle, ni taux de victoire humain mesurés. Prochain diagnostic utile : corriger la prévision Eshara, puis comparer une seule amélioration d’anticipation des dégâts du bot opportuniste à règles fixes ; essais humains sur réserve du héros et risque d’engagement avant rééquilibrage.
