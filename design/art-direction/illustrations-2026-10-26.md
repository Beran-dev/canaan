# Illustrations distinctes — 26 octobre 2026

La version courante reprend [38 illustrations trop proches](distinction-illustrations-2026-10-26.md), livrées dans Windows 0.3.1. Le présent document décrit le premier lot ; son JSON de provenance reflète désormais les images courantes.

Demande : une illustration propre à chaque carte et objectif, ainsi que pour les équipements, pouvoirs, vivres et autres ressources. Direction conservée : **Le bronze et le sel**, peinture mate, bronze martelé, lin indigo, ivoire et paysages minéraux. Les illustrations ne contiennent aucune valeur de règle ni texte d'interface.

## Catalogue

- 30 personnages : douze membres initiaux et dix-huit recrues, dont les quatre talents tactiques.
- 12 pouvoirs : cinq initiaux et sept soutiens.
- 64 objectifs : les sept principaux et toutes les rencontres, y compris les réserves et le Marché des caravanes.
- 15 objets/ressources : équipements Guerre, Science et Travail ; vivres, commandement, soins, protection, trois préparatifs, recrutement, soutien, reconnaissance, pioche et temps.

Une illustration correspond à une définition, pas à un exemplaire possédé : une seconde recrue identique conserve son image. Les bonus d'équipement +1/+2 utilisent l'image de leur domaine ; le montant reste du texte. Aucun changement de règles ou de sauvegarde.

## Production et provenance

Génération avec l'outil intégré **image_gen.imagegen**, une demande distincte par illustration, sans recours à la CLI/API. Les prompts réellement utilisés, chemins des sorties générées, empreintes SHA256 et fichiers livrés sont consignés dans [le catalogue de provenance](illustrations-2026-10-26.json). Le catalogue de production reproductible est `app/scripts/illustration-catalog.mjs`.

Images distribuées : `app/public/assets/illustrations/`. Les sources PNG copiées dans le projet sont conservées dans `app/work/illustrations/originals/`, en plus des sorties originales de l'outil. Les anciens assets validés restent présents et ne sont pas écrasés.

Optimisation de distribution avec Sharp : conversion WebP, qualité 86, personnages/pouvoirs/objets en 512 px de large, objectifs en 960 px. Il s'agit d'un redimensionnement et d'un encodage, sans retouche du contenu peint. L'application ne dépend pas de Sharp à l'exécution.

## Intégration

Manifeste visuel dans `app/src/infrastructure/illustration-manifest.js`, résolution par `definitionId`, identifiant initial ou nom pour les anciens aperçus. Les images sont communes à la main, aux offres de cartes, aux membres affectés et au camp. Les équipements apparaissent aussi en petit médaillon sur le membre équipé et au-dessus du choix de bénéficiaire.

Les scènes d'objectifs occupent la partie basse libre du parchemin et sont agrandies dans les détails. Les ressources ont une miniature ; les récompenses conservent leurs quantités et libellés accessibles, avec une illustration plus grande dans l'infobulle. Les symboles de domaine et leurs couleurs restent lisibles indépendamment de l'image.

## Vérifications

Tests ciblés : couverture de toutes les définitions actuelles, conservation de l'image des exemplaires recrutés, absence de fichiers identiques, décodage WebP, architecture et projection des récompenses. Contrôle UI isolé aux largeurs 1103, 704 et 390 px, sept régions, offres d'équipement/soutien/recrutement et infobulles. Planches de contact de tout le catalogue dans `app/work/illustrations/ui/` ; mesures et erreurs dans `smoke.json`.

La validation visuelle et l'ouverture de la distribution ne remplacent pas un essai sur une autre machine ou un téléphone physique. Aucune simulation d'équilibrage n'est nécessaire pour ce lot d'illustrations.

Résultat : six tests ciblés réussis, aucun fichier manquant ni erreur JS dans le parcours UI. Douze portraits repris pour différencier les visages et âges, puis planches réinspectées. Détails illustrés vérifiés avec titre et bouton dans les marges du parchemin en 1103/704/390 px ; liste intérieure défilante pour les textes longs.

Distribution Windows 0.3.0 : `app/out/illustrated-0.3.0/make/zip/win32/x64/Canaan-win32-x64-0.3.0.zip`. Les 121 images sont décodées dans l'exécutable réel hors ligne sur profil séparé, sans erreur JS ni requête HTTP. ASAR identique aux sources et images contrôlées ; sources PNG et outils exclus. Contrôle ZIP et empreinte dans `app/work/illustrations/desktop/zip.json`.
