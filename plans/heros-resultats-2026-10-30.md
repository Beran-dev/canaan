# Intégration des héros — résultats

30 octobre 2026. `campaign.2-heroes-dev`, sources web uniquement. [Contrat exact](../design/campagne-heros-contrat-v1.md). Héros intégrés à la tranche existante, aucune reconstruction de la caravane ni extension aux douze étapes.

## Résultat livré

Choix Maïra/Élem/Eshara/Hador/Tirsa en cartes en plus de la bannière. Une instance existante du paquet devient héroïque, sans ajout ni modification de ses statistiques initiales. Passifs distincts, actifs une fois par région, état et décisions déterministes, présence étoilée sur le jeton, fiches et panneau de talent. Cibles/admissibilité et coût volontaire visibles. Maïra choisit en cartes entre interception et cible initiale ; Eshara réordonne en cartes, Tirsa choisit son retour en cartes ; consultation/reprise des décisions conservées.

À zéro PV après protections : échec immédiat, file d’effets arrêtée, pas de soin ou de gain ultérieur. Checkpoint par chapitre confirmé par l’utilisateur, même héros/bannière/graine et restauration des usages. Vieilles campagnes sans héros refusées sans conversion ; sauvegarde rapide et illustrations conservées. L’outil historique `campaign-simulations.mjs` refuse désormais les nouvelles règles avant d’écraser les preuves anciennes ; nouvel outil `heroes-simulations.mjs` et dossier séparé.

## Contrôles réalisés

- **235/235 tests de la suite complète** après intégration ; puis **41/41 ciblés** après ajout des contre-épreuves de transition/réessai, de l’XP excédentaire de Tirsa et de la garde d’interception sur cible encore engagée. Aucun second lancement général sans motif.
- Sources de décès : entrée, local, antagoniste, vague, famine, digue, effort volontaire d’Hador ; protections avant constat, aucun renfort après mort. Tests distincts de Maïra facultative/fatale/non récursive, Hador premier compagnon et coût, Élem engagé/en réserve et charges locales, Eshara révélation/pioche courte/vide, Tirsa XP/retour après cinq cartes, invalidités atomiques, reprise pendant décision, anciens formats, usages et identité au réessai/transition.
- **19 vues Edge isolées** : sélection × 1140/825/390, cinq panneaux d’actif × trois formats, reprise de l’ordre d’Eshara sur mobile. Cinq actifs exécutés par la vraie interface sur états moteur de test ; sélection au clavier, consultation/retour à la décision, mouvement réduit. Zéro erreur JS/HTTP et zéro débordement horizontal. Sauvegarde voyage rapide de test strictement identique ; profil et serveur localhost séparés de la partie utilisateur. Captures chargées et inspectées pour sélection bureau/mobile et coût Hador sur mobile.

Preuves : `app/work/heroes-2026-10-30/simulations.json`, `fixtures.json`, `ui/checks.json` et captures. Scripts : `heroes-simulations.mjs`, `heroes-ui-smoke.cjs`. Playwright est un outil de test externe via `CANAAN_PLAYWRIGHT_MODULE`, pas une dépendance d’exécution ajoutée. Edge a été lancé hors bac à sable avec son seul profil de test séparé.

## Pilote ciblé, sans changement des règles

Graine 42, difficulté technique `normal`, politique `heroes.1`. Dix cas Bâtisseurs : cinq héros × politique engagée ou héros jamais affecté/actif jamais utilisé. Six couples supplémentaires : Maïra/Eshara/Tirsa × Veilleurs/Conquérants. Puis cinq contre-épreuves Bâtisseurs à engagement prudent sur un lieu sans danger, après constat des premières défaites. **21 cas**, pas un produit cartésien de héros/bannières/graines/difficultés.

| Cas | Fins de tranche | Défaites héros |
| --- | ---: | ---: |
| Bâtisseurs, politique engagée (5 héros) | 3 | 2 |
| Bâtisseurs, héros jamais engagé (5 héros) | 5 | 0 |
| Six couples Veilleurs/Conquérants | 2 | 4 |
| Cinq contre-épreuves prudentes | 5 | 0 |
| Total | 15 | 6 |

Les six échecs concernent Maïra et Eshara : les garder trop longtemps dans un groupe incomplet expose leurs deux PV. Ils surviennent à Canaan ; les autres cas atteignent Sarel et la fin de tranche. Le mode prudent n’a finalement pas affecté Maïra et Eshara : il ne constitue donc pas une preuve qu’elles peuvent être engagées sans risque, ni une couverture naturelle de tous leurs passifs. Élem peut utiliser l’actif depuis la réserve, ce que la politique a parfois choisi. Les tests et fixtures UI couvrent ces comportements séparément.

**21 rejeux identiques, six réessais vérifiés à checkpoint/usages/RNG/cartes identiques et rejoués, aucune erreur ni limite d’actions.** Les règles n’ont pas été abaissées pour transformer les défaites en victoires. Le pilote ne connaît que les informations visibles, y compris les cartes légitimement révélées par une décision ; il ne choisit pas une affectation d’après le futur caché de la pioche.

## Suite

Essais humains : lisibilité du coût d’Hador et du refus de Maïra, utilité d’Élem selon l’ouvrage, valeur de la révélation avec une vraie réserve, promotions avec Tirsa, arbitrage entre engagement et sécurité du héros. Comparer d’autres graines seulement pour une question précise. Ne pas conclure sur un héros dominant à partir d’une seule graine et de politiques encore simples. Valeurs et limites de présence restent expérimentales ; Ironman, nouveaux portraits et extension à Tazir non inclus. ZIP Windows 0.4.4 toujours antérieur.
