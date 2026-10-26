# Canaan — Plan de développement du MVP avec assets

Date : 21 octobre 2026. Statut : plan proposé, implémentation à démarrer.

## Objectif de livraison

Un prototype local que l’on peut confier à un testeur : comprendre le but, jouer une partie de trois niveaux, choisir ses récompenses, gagner ou perdre et recommencer. La direction artistique « Le bronze et le sel » et la musique de menu « Le fil de la route » donnent une identité cohérente à cette version.

Le MVP existant sert de base. Ce chantier intègre les ressources, améliore la lecture du jeu et fiabilise le parcours ; il ne réécrit pas le moteur ni ne change de technologie sans besoin démontré.

## Références et état de départ

- Règles : gameplay.md, section 13 et décisions validées ultérieures.
- DA validée : design/art-direction/canaan-bronze-et-sel.png.
- Cible de plateau : design/art-direction/canaan-board-concept.png.
- Musique de menu retenue : prototype/assets/audio/canaan-le-fil-de-la-route-v2.wav.
- Application actuelle : HTML, CSS, JavaScript ; 12 minions, 5 pouvoirs, 6 modèles de secondaires et 3 niveaux.
- Les renforcements sont épuisés après usage, récupérés au prochain niveau ; leurs bonus persistent pendant le niveau puis sont remis à zéro.
- Des tests du moteur et des simulations sont disponibles dans work/simulations/. Un parcours navigateur partiel a confirmé les interactions principales et le layout à plusieurs tailles. Une partie complète de trois niveaux reste à vérifier dans le navigateur.
- La sortie des situations bloquées par dispersion n’est pas décidée. Le rappel d’un minion est une proposition, pas une règle approuvée.

Les textes, valeurs et effets inventés dans les images conceptuelles ne sont pas des règles à implémenter.

## Périmètre

Inclus : interface complète, images cohérentes, musique de menu et réglages audio, retours sonores utiles, indications tactiques, trois niveaux, victoire/défaite/redémarrage, lancement local documenté et session de testeurs.

Hors de cette livraison : boutiques, économie, méta-progression, nouvelles familles de cartes, adaptation multi-univers, comptes, serveur de jeu, sauvegarde de partie et application native. Le thème validé devient la présentation par défaut ; les anciennes palettes restent secondaires et ne bloquent pas la livraison.

## Lot 0 — Préparer une base de travail reproductible

- [ ] Examiner les changements existants et conserver le travail déjà présent ; créer un jalon Git identifiable avant l’intégration.
- [ ] Aligner le plan historique et les références de règles : retirer les affirmations devenues fausses sur l’accès navigateur et le statut des pouvoirs épuisés.
- [ ] Vérifier le serveur local et documenter une commande de démarrage stable.
- [ ] Consigner les résultats de référence : tests ciblés et campagne du moteur avec les mêmes graines.
- [ ] Définir une table simple reliant chaque identifiant de carte/objectif à son illustration ; garder la logique des règles indépendante des images.

Sortie : version actuelle lançable, état de départ identifié et ressources manquantes listées. Pas de refonte générale du moteur.

## Lot 1 — Valider une tranche artistique dans le vrai jeu

Livrable : une carte minion, un pouvoir et un objectif jouables dans la nouvelle DA, sur un premier décor.

- [ ] Produire séparément un paysage de salines, un portrait de gardienne, une illustration de pouvoir et une vignette de passage.
- [ ] Construire les cadres, les icônes et la typographie en HTML/CSS/SVG. Les images ne contiennent ni règles ni chiffres.
- [ ] Définir les couleurs et dimensions communes : encre/ivoire, bronze, terre cuite/guerre, indigo/science, olive/travail.
- [ ] Afficher les trois domaines à position constante et les PV actuels/maximaux, y compris les blessures.
- [ ] Montrer les états sélectionné, affecté, blessé, épuisé, prêt à résoudre et principal verrouillé, avec texte ou symbole en complément de la couleur.
- [ ] Vérifier visuellement le résultat dans le navigateur à la taille réelle d’utilisation, avant de lancer toute la production d’images.

Sortie : règles lisibles à 100 % de zoom, cartes jouables au clavier et à la souris, pas de contenu essentiel caché par l’illustration. Cette tranche sert de référence pour le reste des assets.

## Lot 2 — Intégrer le plateau et les écrans du parcours

- [ ] Reprendre la hiérarchie de la maquette : trajet des trois niveaux, principal, quatre secondaires, main et zone de commandes.
- [ ] Garder la main et « Fin du tour » accessibles sur bureau ; adapter le nombre de colonnes et le défilement sur fenêtre étroite.
- [ ] Afficher la progression numérique de chaque objectif et le quota du principal ; distinguer seuil de base et pression.
- [ ] Clarifier les affectations avec portraits et accès aux informations complètes des minions.
- [ ] Appliquer la DA à l’accueil, aux règles, au choix de récompense, au passage de niveau et aux fins de partie.
- [ ] Gérer le focus des fenêtres modales et restaurer le focus au retour au jeu.
- [ ] Prévoir l’absence d’une image : emplacement stable, nom et valeurs toujours lisibles.

Sortie : un niveau entier jouable dans la DA, sans chevauchement entre zones. Les captures de validation couvrent au minimum 1440×900, 1366×768 et 390×844. Sur mobile, l’accès à toutes les actions est exigé ; le confort du glisser-déposer tactile reste à évaluer.

## Lot 3 — Produire et décliner les assets de la collection

Inventaire cible, après validation du lot 1 :

| Famille | Cible | Remarques |
| --- | ---: | --- |
| Portraits de minions | 12 | Même cadrage et même traitement pictural |
| Illustrations de pouvoirs | 5 | Actions collectives ou objets identifiables |
| Vignettes de secondaires | 6 | Une par modèle ; réutilisées entre niveaux |
| Paysages de niveaux | 3 | Salines, gorges, vallée ; déclinaisons pour le principal |
| Dos de carte | 1 | Lin indigo et motif de route |
| Icônes et états | Petit système vectoriel | Domaines, PV, verrou, épuisement ; pas de bitmap par état |

- [ ] Garder les images sources hors du chargement courant, avec nom et provenance.
- [ ] Exporter les versions de jeu aux dimensions adaptées et avec compression ; supprimer la dépendance aux planches conceptuelles comme images d’interface.
- [ ] Produire par petites séries, vérifier les cadrages en jeu, puis compléter la collection.
- [ ] Réutiliser provisoirement une illustration identifiée comme telle si nécessaire ; aucune carte ne doit être invisible ou ambiguë.

Sortie : toutes les cartes et tous les modèles d’objectifs ont une ressource cohérente, sans téléchargement d’images externes au lancement. Aucun texte de gameplay n’est figé dans une image.

## Lot 4 — Intégrer l’audio

- [ ] Intégrer « Le fil de la route » au menu après une interaction utilisateur, avec boucle et fondu de sortie au début de la partie.
- [ ] Prévoir volumes séparés musique/ambiance et effets, coupure générale et mémorisation locale des préférences.
- [ ] Préparer 8 à 10 événements sonores : pioche, pose, pouvoir, récompense, blessure, épuisement, résolution secondaire, passage de niveau, victoire et défaite. Certains sons peuvent partager une base.
- [ ] Remplacer progressivement les bips les plus saillants et contrôler les volumes par une écoute réelle avec le porteur du projet.
- [ ] Sérialiser ou regrouper les sons de résolutions multiples pour éviter l’empilement sonore.
- [ ] Évaluer une ambiance de partie plus espacée. La V1 à dominante de souffle n’est pas retenue. Une nouvelle musique de partie reste optionnelle pour cette livraison ; le jeu peut utiliser les seuls effets.
- [ ] Vérifier absence de démarrages multiples, arrêt au redémarrage, blocage éventuel de lecture automatique et fonctionnement sans son.

Sortie : menu musical, effets compréhensibles, volume confortable, aucune information exclusivement sonore. La préférence de l’utilisateur valide la qualité musicale ; une analyse numérique seule ne suffit pas.

## Lot 5 — Lisibilité tactique et résolution des blocages

Améliorations possibles sans nouvelle règle :

- [ ] Prévisualiser la contribution d’une carte à l’objectif visé : valeur actuelle, valeur après pose et seuil.
- [ ] Montrer avant la fin du tour les objectifs prêts et les pressions attendues, sans prétendre prédire une cible de blessure aléatoire.
- [ ] Expliquer les pouvoirs indisponibles et l’épuisement dans la main et les règles.
- [ ] Rendre le journal utile et lisible pendant les résolutions multiples.

Décision nécessaire avant d’ajouter une mécanique :

- [ ] Comparer des sorties possibles aux parties bloquées : rappel à coût ou fréquence limitée, ou autre solution proposée par le porteur du projet.
- [ ] Simuler les variantes sur les mêmes mélanges et préciser leurs limites ; ne pas assimiler un bot aléatoire à un joueur débutant.
- [ ] Soumettre une proposition concrète avec conséquences sur les règles, puis attendre validation avant de l’intégrer au prototype.
- [ ] Après validation, mettre à jour les règles et vérifier que la sortie du blocage est compréhensible en jeu.

Sortie : le joueur comprend ce qui se passe et dispose d’une réponse validée aux situations bloquées. Ce point est un critère de livraison aux testeurs, même si l’habillage peut avancer avant sa résolution.

## Lot 6 — Validation et version testeurs

- [ ] Relancer les tests ciblés et les simulations du moteur après les changements de logique.
- [ ] Effectuer dans le navigateur une partie complète jusqu’à la victoire, un scénario de défaite et un redémarrage.
- [ ] Couvrir remélange, blessures conservées, pouvoirs sans cible, épuisement/récupération, remise à zéro des bonus, principal déverrouillé et récompenses multiples.
- [ ] Vérifier le chargement sans cache, les images manquantes, les erreurs console, les petites fenêtres et les interactions clavier.
- [ ] Faire découvrir le jeu à quelques testeurs sans explication orale ; relever premier choix compris, hésitations, tours sans décision, durée, blocages et ressenti sonore.
- [ ] Corriger les problèmes bloquants et les incompréhensions récurrentes avant d’ajouter du contenu.
- [ ] Fournir une version identifiable, une commande de lancement, un guide court et un formulaire de retour simple.

Sortie : un testeur peut démarrer, comprendre ses actions, terminer une partie et recommencer sans console ni assistance. Les limitations connues sont explicitement documentées.

## Ordre d’exécution et jalons

1. Base stable : lot 0.
2. Première preuve en jeu : lot 1, puis lot 2 avec un petit ensemble d’images.
3. Collection et son : lots 3 et 4, en gardant une version jouable à chaque étape.
4. Décisions tactiques : lot 5 ; la proposition contre les blocages peut être préparée dès le lot 0, sans retarder la tranche artistique.
5. Version testeurs : lot 6.

Créer un jalon Git après chaque lot cohérent ; ne pas faire dépendre un jalon d’images encore en génération. Après le premier niveau habillé, réévaluer l’effort restant sur des assets réels plutôt que fixer dès maintenant une date de livraison incertaine.

## Première tâche à lancer

Réaliser le lot 0, puis intégrer une gardienne, un pouvoir de renforcement et un objectif de passage dans le plateau existant. Montrer une capture du vrai jeu avec une carte blessée et un pouvoir épuisé, puis étendre ce résultat au niveau 1.

## Développement séparé — 21 octobre 2026

La nouvelle base est dans app/. Ne plus étendre prototype/ pour le développement du MVP. Le détail de la fondation livrée, de sa validation et des limites restantes figure dans plans/codebase_foundation.md ; l’architecture est documentée dans app/ARCHITECTURE.md.
