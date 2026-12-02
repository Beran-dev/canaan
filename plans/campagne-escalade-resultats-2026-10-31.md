# Retour plus exigeant — résultats du 31 octobre 2026

Contrat : [coordination et escalade](../design/campagne-escalade-contrat-v1.md). Règles campaign.7-escalation-dev ; référence campaign.6-finale-dev, politique identique campaign-playtest.1. Ce rapport distingue l’implémentation des effets effectivement observés.

## Livraison

Quatre principaux combinent influence et minimums de domaine : Méren Science 8, Rémat Travail 10, terres Guerre 10, finale Guerre 10/Science 8/Travail 10. Influence de base 29/31/32/36, aides et décalage de difficulté conservés sur cette composante seulement. Croissance des terres dès la fin du tour 4, +1 plafonné à +6 ; finale +1 puis +2 dès la fin du tour 6, plafond +10. Calendrier commun aux effets, au résumé et à la fiche. Badges distincts pour chaque domaine sur les principaux combinés.

Aucun nouveau pouvoir ni soutien activable. Aucune obligation d’engager le héros, aucun changement des promotions/équipements/haltes/famine ni des huit premiers chapitres. Anciennes sauvegardes incompatibles conservées sans migration silencieuse ; voyage journey.11 inchangé.

## Comparaison appariée

90 nouvelles premières tentatives, comparées aux 90 existantes : trois profils × cinq héros × deux scénarios × trois difficultés. Mêmes graines, bannières, ordres et politique, sans ajout de coups aléatoires ni adaptation du bot. Une victoire perdue peut aussi être gagnée en difficulté supérieure via un autre chemin de décisions ; ne pas traiter les dix conditions comme un taux humain.

| Niveau | Profil | Victoires avant | Victoires après | Victoires communes | Tours avant → après sur ces mêmes victoires |
| --- | --- | ---: | ---: | ---: | --- |
| Normal | Pressé | 10/10 | 10/10 | 10 | 54.2 → 54.2 |
| Normal | Prudent | 10/10 | 9/10 | 9 | 61.2 → 61.7 |
| Normal | Opportuniste | 6/10 | 5/10 | 5 | 66.8 → 68.2 |
| Difficile | Pressé | 9/10 | 9/10 | 9 | 57 → 58.1 |
| Difficile | Prudent | 10/10 | 10/10 | 10 | 61.7 → 63.4 |
| Difficile | Opportuniste | 6/10 | 6/10 | 6 | 69.8 → 73.8 |
| Extrême | Pressé | 8/10 | 8/10 | 8 | 58 → 58.8 |
| Extrême | Prudent | 10/10 | 10/10 | 10 | 65.4 → 65.7 |
| Extrême | Opportuniste | 4/10 | 5/10 | 4 | 74.5 → 73.8 |

Total : 72 victoires après contre 73 avant. Effet modéré, pas de hausse uniforme de la durée ou des échecs. Les exigences modifient réellement les affectations mais une caravane déjà équilibrée peut encore terminer rapidement ; les bots ne mesurent pas l’effort de réflexion humain.

## Durées des quatre derniers chapitres

Chaque ligne compare uniquement les mêmes campagnes gagnantes avant et après, avec son dénominateur. Pas de moyenne mélangeant victoires et défaites précoces.

| Niveau / profil | Cas communs | Méren | Rémat | Terres | Finale |
| --- | ---: | --- | --- | --- | --- |
| Normal / Pressé | 10 | 4.3 → 4.4 | 4.9 → 4.8 | 4.9 → 4.8 | 4.3 → 4.4 |
| Normal / Prudent | 9 | 5.6 → 5.8 | 5.1 → 5 | 5 → 5.2 | 5.6 → 5.7 |
| Normal / Opportuniste | 5 | 6.4 → 6.4 | 4 → 4.6 | 5.2 → 7 | 6 → 5 |
| Difficile / Pressé | 9 | 4.7 → 4.7 | 5.3 → 5.4 | 4.7 → 5.3 | 4.4 → 4.8 |
| Difficile / Prudent | 10 | 4.6 → 4.8 | 4.8 → 5.3 | 5.1 → 6 | 5.3 → 5.4 |
| Difficile / Opportuniste | 6 | 6.3 → 6.3 | 5.7 → 6.3 | 5.3 → 6.8 | 5 → 6.8 |
| Extrême / Pressé | 8 | 4.8 → 4.9 | 5.4 → 5.4 | 4.4 → 5.3 | 4.9 → 4.6 |
| Extrême / Prudent | 10 | 5.6 → 5.7 | 5.4 → 5.4 | 5.3 → 5.6 | 5.3 → 5.2 |
| Extrême / Opportuniste | 4 | 6.5 → 5.5 | 6.8 → 5.5 | 5.5 → 6.3 | 5.5 → 6.3 |

La hausse la plus régulière concerne les terres. La finale reste inégale : l’opportuniste difficile passe de 5 à 6,8 tours, mais le pressé normal reste autour de 4,4 et plusieurs profils sont presque inchangés. Ce premier lot ne démontre donc pas encore une montée dramatique bien ressentie jusqu’au dernier chapitre. Ne pas ajouter mécaniquement des blessures pour obtenir un nombre de défaites cible.

## Changements d’issue et diagnostic

- Normal, prudent/Tirsa/137/Conquérants : auparavant victoire en 64 tours, désormais défaite à la finale, tour local 13, après cinq événements de famine. Le héros réservé reçoit deux blessures de famine ; le coup fatal est famine. C’est le seul cas de famine de cette nouvelle matrice (5 événements), contre aucun dans la référence.
- Normal, opportuniste/Tirsa/137/Conquérants : auparavant victoire, désormais défaite dans les terres au tour 3 sous le danger local du chemin des vergers ; pas une exécution directe par la nouvelle croissance.
- Extrême, opportuniste/Élem/42/Veilleurs : auparavant défaite dans les terres, désormais victoire. Les nouveaux objectifs changent le chemin des décisions du bot ; le résultat n’est pas monotone.

**Diagnostic ciblé hors matrice** : depuis le checkpoint final exact du cas prudent/Tirsa perdu, mêmes héros/bannière/graine et 8 vivres au départ, priorité à la sortie, héros réservé et récupération Tirsa choisissant de la Guerre. Victoire au tour local 5, 20 commandes, rejeu identique. Ce cas prouve une voie de victoire depuis ce checkpoint ; il ne prouve pas la solvabilité de tous les états. La victoire de diagnostic ne remplace pas la défaite comptée dans les 90 premières tentatives. Preuve : app/work/campaign-escalation-2026-10-31/final-retry-diagnostic.json.

## Vérifications

- Suite complète : 262/262 tests réussis. Trois nouveaux tests : influence et minimums simultanés, aides ne supprimant pas les domaines ; départ/plafond de croissance des terres ; accélération finale, plafonnement et budget acquis conservé après réduction. Tests de graphe/reprise adaptés à la nouvelle forme des conditions, helpers synthétiques explicitement simplifiés pour isoler leurs scénarios.
- 90/90 rejeux identiques, 18 restaurations de checkpoint, zéro erreur de commande/conservation et aucune limite de commandes atteinte. Rejeu supplémentaire du diagnostic final identique.
- Les mesures des huit premiers chapitres sont identiques à la référence dans les 90 scénarios : durées, vivres, PV héros et promotions par chapitre accompli. Ce contrôle n’est pas une comparaison de chaque événement interne.
- 18 vues UI en 1140/825/390, comprenant début des quatre chapitres, terres tour 4 et finale tour 6 ; puis quatre contrôles ciblés de lisibilité finale après ajout des badges. Un chevauchement avec la barre a été corrigé par une hauteur de ligne réservée, sans changer la taille extérieure du plateau. Assertion géométrique des badges sous la barre, aucune erreur JS/HTTP ni débordement horizontal, sauvegarde voyage de test préservée. Captures bureau et mobile inspectées. Pas de profil utilisateur employé.

Preuves : app/work/escalation-tests-2026-10-31.txt ; app/work/campaign-escalation-2026-10-31[-hard|-extreme]/ ; comparaison app/work/campaign-escalation-2026-10-31-comparison.json ; préfixes app/work/campaign-escalation-2026-10-31-prefix-check.json ; interface app/work/campaign-escalation-ui-2026-10-31/ui/checks.json et readability-checks.json. Scripts : campaign-escalation-playtest.mjs avec argument normal/hard/extreme, puis campaign-escalation-report.mjs. Les preuves campaign.6 et scripts correspondants sont conservés ; leurs sauvegardes ne sont pas migrées.

## Limites et suite

Deux graines, trois bannières réparties et deux ordres, pas de croisement exhaustif. Profils heuristiques, pas joueurs optimaux ni profils humains validés. Le défaut connu du passif d’Eshara est conservé pour isoler cette expérience. Aucun nouveau visuel ni ZIP Windows.

Faire jouer les conditions combinées et le calendrier, surtout la coordination de Guerre après les dépenses facultatives. Ce premier lot rend les décisions plus structurées, mais son effet global mesuré reste modéré. Les soutiens activables et nouveaux pouvoirs proposés restent une évolution séparée ; ne pas les présenter comme livrés. Une prochaine hypothèse doit être isolée plutôt qu’empiler des sanctions ou relancer automatiquement une matrice plus vaste.
