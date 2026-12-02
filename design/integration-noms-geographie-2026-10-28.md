# Intégration des noms et de la géographie — 28 octobre 2026

**Lot terminé ensuite en version Windows 0.4.0, avec les fiches narratives complètes** : [livraison](livraison-narrative-0.4.0.md). Le statut « sources web seules » ci-dessous décrit la première étape de cette intégration.

Livrée dans les sources web de app/, réutilisées par une future construction Electron. **Le ZIP Windows 0.3.4 n’a pas été reconstruit pour ce lot.**

## Comportement livré

Les 30 portraits ont un prénom ; leur fonction figure dans les survols, fiches, listes et offres. Les pouvoirs suivent l’étude, dont Partage des armes, Coupe des signes, Main sur la pierre, Rappel au camp et Labeur de nuit. Les équipements deviennent Armure de bronze, Disque des ombres et Outils de bâtisseur ; domaines et quantités restent visibles.

Les régions affichent Salines de Namar, Marais de Sarel, Défilé de Kédran, Oasis de Tazir, Cité de Méren, Hauts de Rémat et Portes de Canaan. Les objectifs suivent la sélection de l’[étude](etude-noms-2026-10-27.md), à deux précisions près : **Arbre des Veilles** et **Pierre des Oiseaux** évitent d’affirmer une espèce non établie. Les autres propositions, dont Pierre du seuil et Métier oublié, sont retenues comme noms de présentation.

La carte du trajet reprend la [géographie de travail](geographie-v0.1.md) et distingue position actuelle, chemin parcouru et destinations suivantes. Les choix restent dans leurs blocs de pierre. Sur petit écran, la carte se parcourt horizontalement et se centre sur la région actuelle ; la page ne déborde pas horizontalement. Le trajet peut défiler verticalement pour accéder aux destinations ; aucun défilement n’est ajouté au plateau. Les bords du parchemin restent fixes autour de la zone de lecture.

Noms utilisés dans la main, les affectés, survols, offres, décisions, fiches, piles, camp, trajets, messages d’effets, journal et bilan. Le rapport exporté emploie les nouveaux noms de régions et d’objectifs.

## Compatibilité

`content/v2/names.js` porte les 116 correspondances de présentation. `named-content.js` résout définitions, instances recrutées, aperçus d’offre et anciens/nouveaux noms. Il conserve les fonctions dans les libellés « prénom · fonction ». Textes d’ambiance et illustrations utilisent la même résolution ; leurs métadonnées historiques restent les repères des définitions du moteur.

Les champs du domaine, identifiants, commandes, effets, graphe et ruleset journey.8 sont inchangés. Les éventuelles copies d’une définition partagent encore leur identité et leur portrait ; aucun principe d’unicité des personnages ni nouvelle règle de recrutement n’est ajouté.

Le fond de carte est un nouveau SVG local dérivé de la carte documentaire. Les illustrations validées ne sont pas remplacées.

## Vérifications

**26 tests ciblés réussis** : six tests des correspondances, décisions sans mutation, événements nommés, fonctions conservées, géométrie et rejeu ; vingt tests existants d’architecture, voyage, recrutement et sauvegarde. Les voyages enregistrés rejouent les mêmes commandes avec le même ruleset et les mêmes états. Les fichiers fournis restent inchangés ; l’export rétablit la difficulté par défaut comme le faisait déjà la session.

Syntaxe des 103 modules source vérifiée. Pas de suite générale, de nouvelle simulation ou de campagne d’équilibrage : aucune règle modifiée.

**Contrôle navigateur isolé en 1140/825/390 × 850** :

- 135 panneaux de cartes/équipements : noms, fonctions, textes attendus et absence de débordement.
- 192 panneaux d’objectifs : les 64 titres et textes dans chaque format.
- 21 vues de carte : sept régions dans chaque format, sept positions et neuf liaisons, position courante correcte et page sans débordement horizontal.
- 21 offres régionales : noms, fonctions et sélection des recrues.
- Départ réel, affectation par clic, fiche d’un membre, pioche, destination choisie au pointeur après défilement et noms du bilan exporté.
- Chargement explicite de l’image de carte, captures bureau/mobile inspectées, zéro erreur JavaScript ou HTTP.

Serveur sur port éphémère, contexte navigateur neuf, aucune sauvegarde utilisateur utilisée. Preuves : `app/work/names-geography-2026-10-28/`, notamment `ui-verification.json`. Script : `app/scripts/names-geography-smoke.cjs` avec Playwright disponible comme outil de développement.

Le navigateur de test a été autorisé hors bac à sable. Une attente d’inactivité réseau a été remplacée par l’attente de l’image exacte, l’audio pouvant maintenir des requêtes actives. Un test de non-régression protège la fonction dans les libellés déjà nommés, pour éviter de la remplacer à nouveau par le prénom dans les listes.

## Limites

Pas de nouvelle distribution Electron vérifiée, de téléphone physique ou d’autre machine. La mémorisation des noms et l’attachement aux personnages restent à éprouver auprès des testeurs. Aucun pays d’origine, frontière politique ou événement expliquant l’exode n’est fixé par cette intégration.
