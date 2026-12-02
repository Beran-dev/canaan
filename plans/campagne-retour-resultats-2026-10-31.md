# Campagne : confrontations, Méren et Rémat — résultats du 31 octobre 2026

Règles campaign.5-return-dev. Contrat : [retour](../design/campagne-retour-contrat-v1.md).

## Vérifications moteur et session

Suite complète Node : 256/256 tests réussis. Les tests de graphe contrôlent les 120 permutations des confrontations par seuils principaux synthétiques : ce ne sont pas 120 campagnes simulées. Contrôles de conservation dynamique, volontaire en défausse, refus de récompense, Dépositaire sans blessure, état-major si Sévra neutralisée/morte, commandes invalides atomiques. Deux tests supplémentaires couvrent entrée Méren/Rémat, faits essentiels indépendants du choix, variante artisan payante et checkpoint/reprise propre à Rémat. La reprise d’échec utilise un état synthétique dédié.

## Pilote réel

Commande : node scripts/return-simulations.mjs depuis app/. Cinq parcours publics complets sur dix chapitres, cinq rejeux identiques ; graine 42, normal, bannière bâtisseurs. Trois ordres avec Hador tenu en réserve, puis Hador actif et Tirsa active. 48/54/56/49/49 tours ; 12/11/10/13/11 promotions ; effectif final 18 dans chaque cas, volontaire réellement rencontré ; 2/2/3/2/3 épuisements ; aucune famine ni défaite. Les simulations ne démontrent pas l’équilibrage humain, le plaisir ni la rétention. Preuves JSON et sauvegardes : app/work/return-2026-10-31/.

Le pilote antérieur à huit chapitres reste conservé sous app/work/confrontations-2026-10-31/. Son contrôle UI initial a été interrompu par le changement de version des règles ; aucune réussite intégrale de ce script ancien n’est revendiquée.

## Interface

42 vues contrôlées en 1140, 825 et 390 px : 36 pour choix de routes, sept plateaux, promotions, volontaire et fin de tranche ; six pour les choix narratifs de Méren/Rémat. Aucun débordement horizontal, aucune erreur JavaScript/HTTP. Choix de confrontation au clavier, reprise identique, consultation/retour aux récompenses, refus du volontaire conservant la libération, sauvegarde voyage de test inchangée. Captures Méren bureau, Rémat tablette/mobile et choix Méren mobile inspectées visuellement. Preuves : app/work/return-2026-10-31/ui/checks.json et choices-checks.json. Aucun profil utilisateur ni sauvegarde voyage réelle employés.

## Limites

Une seule graine/bannière et deux héros dans le pilote ; paramètres expérimentaux, pas de matrice exhaustive ni de nouveau ZIP Windows. Géographie provisoire, cinq confrontations regroupées avant Méren. Bassin et sceau : faits narratifs sans bonus numérique de domaine. Terres de Canaan et finale non implémentées.
