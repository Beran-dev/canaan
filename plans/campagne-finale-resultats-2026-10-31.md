# Campagne complète — preuves du 31 octobre 2026

Contrat : [finale](../design/campagne-finale-contrat-v1.md), règles campaign.6-finale-dev.

## Moteur

Suite complète Node : 258/258 réussis. Puis trois tests ciblés finaux réussis, dont un ajouté après la suite : checkpoint final/restauration, victoire du principal avant pression restante, fin seulement après douze chapitres, deux choix d’approche, absence de bénédiction numérique, absence de verrou lié aux aides facultatives, remplacement des chefs neutralisés. Le test de reprise emploie une défaite synthétique. Les 120 ordres logiques des confrontations restent couverts par la suite ; ce ne sont pas 120 campagnes simulées.

## Parcours publics

node scripts/finale-simulations.mjs depuis app/ : cinq victoires sur douze chapitres, cinq rejeux identiques, graine 42, normal, bâtisseurs. Trois ordres Hador en réserve, puis Hador actif et Tirsa active. 60/62/66/58/58 tours, 12/11/12/13/11 promotions, 5/2/4/2/3 épuisements, aucun cas de famine ni de défaite. Effectif final 18 dans les cinq cas, recrutement réellement rencontré. JSON, commandes et fixtures : app/work/finale-2026-10-31/. Ne prouve ni plaisir, ni rétention, ni taux de victoire humains. Une seule graine/bannière, deux héros, politique prudente ; aides de fin et choix chiffrés encore expérimentaux.

## Interface

Douze vues contrôlées en 1140/825/390 : terres de Canaan, plateau final, choix d’approche et épilogue. Aucun débordement horizontal ni erreur JavaScript/HTTP. Contrôles complémentaires : sélection clavier, sauvegarde/reprise identique, refus du volontaire conservant la libération, sauvegarde voyage de test préservée. Captures finale tablette, épilogue bureau et choix mobile inspectées visuellement. Preuves : app/work/finale-2026-10-31/ui/checks.json. Profil et sauvegarde de test, aucune partie utilisateur employée.

## Reste

Essais humains et diversité graines/bannières/héros avant ajustements ; géographie définitive et possibilité d’entrelacer les confrontations ; illustrations propres aux étapes et passe éditoriale ; nouvelle distribution Windows sur demande. Aucun de ces travaux n’est présenté comme accompli par les simulations.
