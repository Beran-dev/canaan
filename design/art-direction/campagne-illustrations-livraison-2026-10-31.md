# Illustrations de campagne — livraison du 31 octobre 2026

Les 72 emplacements du catalogue sont illustrés dans les sources de l’application : douze principaux, douze antagonistes et 48 secondaires, dont douze exceptionnels. Trois compositions supplémentaires représentent les officiers lorsque Sévra ou Aram sont absents. [Galerie complète](campagne-illustrations-galerie-2026-10-31.html), [inventaire soldé](campagne-illustrations-manquantes-2026-10-31.json), [provenance et empreintes](campagne-illustrations-livraison-2026-10-31.json).

## Production

| Origine | Nombre | Usage |
| --- | ---: | --- |
| Images générées retenues | 59 | Scènes, oppositions et trois variantes d’officiers |
| Recherches antérieures converties | 5 | Principaux : siège, carrière, sanctuaire, forteresse, maison du serment |
| Images existantes réemployées | 8 | Digues/pilotis, canal/jardin, poterne, citerne, abri et grange |
| Portraits partagés | 3 clés | Deux reprises de Sévra et une d’Aram |

Soit 75 clés, 72 fichiers distincts utilisés et 64 nouveaux WebP. Les fichiers préexistants, dont les cinq portraits héroïques, sont conservés. Les fichiers distincts utilisés totalisent environ 18,1 Mo. Encodage des nouvelles images : WebP qualité 88, largeur maximale de 1 024 px, proportions conservées.

Outil : image_gen. Les PNG acceptés sont conservés sous `app/work/campaign-art-2026-10-31/originals/`, avec leurs chemins de génération dans la provenance. Les cinq PNG de recherche restent dans leurs dossiers d’origine. Le [plan final](campaign-art-production-plan-2026-10-31.json) conserve les prompts et les générations. Édran a été refait une fois : la première version paraissait endormie ou vaincue ; le gardien debout est celui livré. Les deux sources restent conservées. Total : 60 générations, 59 retenues.

## Direction et continuité

Les scènes représentent une action liée à chaque lieu : ouvrir un vantail, réparer une roue, remplir les outres, étayer une rampe ou relever les balises. Pierre claire, eau, tissus et bronze constituent le vocabulaire commun ; les soldats évitent les codes de la légion romaine. Marais de Sarel, jardins de Tazir, carrière, terrasses du sanctuaire, col et archives différencient les étapes. Canaan conserve les repères de lac, porte de bois et canaux, sans imposer un plan architectural définitif.

Aram et Sévra conservent exactement leur portrait entre leurs cartes ; le contexte de leur première scène reste donc visible lors des réemplois. Le Dépositaire apparaît comme une personne âgée attentive dans une cour habitée, sans attaque magique ni blessure. Trois compositions d’officiers servent aux variantes sans les antagonistes absents.

## Intégration

`app/src/infrastructure/campaign-illustrations.js` complète les manifestes ordinaires et héroïques. Le résolveur commun alimente plateau, survol et fiche. Les variantes utilisent les trois titres exacts produits par `campaignAntagonistTitle`, après contrôle de la région et de l’objectif : tout renommage de ces titres doit adapter le résolveur et son test. Aucune métadonnée artistique ajoutée aux sauvegardes.

Le cadrage vertical des fenêtres d’antagoniste est ajusté dans `campaign.css`. Ces fenêtres restent étroites, avec les seuils en superposition ; fiche et galerie donnent à lire la composition. Relief des principaux, masques et géométrie du plateau conservés. Aucun changement de règles/progression/sauvegarde dans ce lot ; travail de l’autre conversation préservé.

`app/scripts/prepare-campaign-illustrations.cjs` prépare WebP, manifeste et provenance depuis le plan final. Sharp est fourni par `CANAAN_SHARP_MODULE` ou le module local ; aucune dépendance ajoutée à l’exécution du jeu. `campaign-art-review.cjs` génère la galerie et quatre planches de contrôle.

## Contrôles réalisés

- Sept tests ciblés réussis : 72 objectifs, variantes de mort/neutralisation, portraits partagés, fichiers WebP/empreintes et préservation des illustrations ordinaires/héroïques.
- Syntaxe des deux modules de résolution/manifeste et des trois scripts de préparation/relecture/UI contrôlée.
- Banc UI isolé, vrais composants `RegionBoard`, `ObjectivePreview` et `ObjectiveDetails` : 45 plateaux en 1 140/825/390 px et trois fiches ouvertes, 75 clés décodées, image cohérente entre les trois présentations. Aucun débordement horizontal, aucune mutation du domaine ou des marqueurs de sauvegarde de test.
- Après le dernier recadrage, contrôle ciblé de 18 plateaux/trois fiches : Aram, Sévra, Édran et variantes. Aucune erreur JS/HTTP ni requête externe lors des deux contrôles. Il s’agit d’un banc des composants de présentation, pas d’une campagne parcourue par commandes.
- Quatre planches couvrant les 75 clés inspectées, ainsi que des captures de plateau et de fiche sur ordinateur/mobile. Preuves sous `app/work/campaign-art-2026-10-31/`, résultats `ui/checks.json` et `ui/crop-checks.json`. Aucun accès au profil utilisateur.

Aucune simulation de gameplay ou suite générale relancée pour ce lot. Sources web actualisées ; aucune nouvelle archive Windows produite.

## Finition distincte

Les besoins optionnels restent ouverts : halte commune, refuge présentant les destinations, épilogue du partage des semences, carte après fixation des accès, éventuelles vignettes du bassin et du sceau. Ils ne correspondent pas aux 72 clés d’objectifs raccordées. La galerie reste à relire artistiquement avec le porteur du projet ; ces illustrations ne valent pas validation définitive de toute la géographie.
