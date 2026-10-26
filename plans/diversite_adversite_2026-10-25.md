# Livraison diversité/adversité — 25 octobre 2026

Règles : `design/diversite-et-adversite.md`. Voyage `journey.8` ; difficultés et graphe inchangés. Référence régionale isolée `salt.8` et fondation `foundation.3` conservées ; les nouvelles mécaniques et offres sont activées dans le voyage.

## Vérifications

- Suite complète : 166 tests passent, dont 16 nouveaux scénarios de diversité/adversité. Atomicité, refus et rejeu d'approches, coût du raccourci avant gain, alarmes vides et ponctuelles, victoire avant danger, plafonds et nouveau lieu protégé à son apparition, distinction local/régional, bonus temporaires, tenue rompue par blessure, nouveaux talents, échange et conservation dynamique, archivage historique et blocage prouvable.
- Deux références complètes atteignent Canaan par les routes Marais/Oasis et Défilé/Ruines ; `app/tests/fixtures/v2-diverse-journeys.json`. Anciennes références conservées, sans changement de leur version pour les faire accepter.
- Parcours web isolé : approches, annulation avant affectation, reprise avec choix en attente, négociation, annonces de danger, sept soutiens sur quatre pages et archivage byte-for-byte d'une sauvegarde journey.7. Fenêtres 1103×850, 704×850 et 390×690 ; contenus d'objectifs/menaces sans débordement, aucune erreur JavaScript capturée. Captures/mesures : `app/work/diversity/ui/` ; script `app/scripts/diversity-ui-smoke.cjs`.
- Validation de syntaxe : 146 modules contrôlés par le script du projet. Aucun asset validé ni fichier du prototype modifié pour ce lot.

## Simulations ciblées

Douze cas, politique excellente version 3, caravane Bâtisseurs, graines 7 et 42, deux routes représentatives, trois difficultés. Pas de matrice générale de centaines de parties. Tous les états finaux ont été rejoués exactement ; deux cas comparés au moteur ordinaire avec snapshots. Résultats bruts : `app/work/diversity/simulations.json` ; script `app/scripts/diversity-simulations.mjs`.

| Difficulté | Route intermédiaire | Graine 7 | Graine 42 |
|---|---|---|---|
| Normal | Marais → Oasis | Victoire, 30 tours | Victoire, 27 tours |
| Normal | Défilé → Ruines | Victoire, 32 tours | Victoire, 39 tours |
| Difficile | Marais → Oasis | Victoire, 30 tours | Victoire, 24 tours |
| Difficile | Défilé → Ruines | Victoire, 30 tours | Victoire, 27 tours |
| Très difficile | Marais → Oasis | Victoire, 29 tours | Victoire, 19 tours |
| Très difficile | Défilé → Ruines | Victoire, 37 tours | Défaite, 33 tours |

Onze victoires du bot et une défaite vérifient surtout que les parcours restent praticables et les états cohérents. Ce petit ensemble corrélé ne mesure ni taux humains, ni plaisir, ni durée réelle, ni ordre statistique des difficultés. Le bot change de plan selon les ressources ; un mode plus dur peut donc produire une traversée plus courte. Aucune comparaison causale au moteur journey.7 n'est revendiquée. Le bot utilise peu certains nouveaux soutiens : leurs scénarios dédiés restent nécessaires.

## Limites de livraison

La version web est mise à jour. Nouvelle partie requise pour les nouvelles règles ; archive historique conservée localement lors du remplacement. Le ZIP Electron n'a pas été reconstruit. Pas de téléphone physique, pas de test humain complet. L'équilibrage, les retours sur les choix et le temps passé en décisions restent à mesurer.
