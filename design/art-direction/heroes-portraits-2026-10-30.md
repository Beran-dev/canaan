# Cinq portraits propres aux héros

30 octobre 2026. Demande utilisateur : les images de sélection étaient celles des membres ordinaires ; produire des illustrations nouvelles pour les héros. Génération par l’outil intégré **image_gen.imagegen**, cinq appels distincts, sans CLI/API. [Prompts exacts, sources et empreintes](heroes-portraits-2026-10-30.json).

## Direction et livrables

Portraits peints rectangulaires, bronze martelé, lin indigo et ivoire, paysages minéraux du Levant imaginaire de Canaan. Pas de texte, chiffres, cadre peint, vignette circulaire ou costume romain. Chaque héros conserve son identité générale mais reçoit une scène, une pose et une composition inédites :

- Maïra retient une issue d’évacuation, vêtement indigo et épaule de bronze.
- Élem consolide une traversée avec corde, étai et maillet.
- Eshara observe la route et le ciel du camp à l’aube, tablette et instrument de visée.
- Hador ouvre la marche dans un col, geste de halte et hampe de bois.
- Tirsa encourage les voyageurs près d’un embarcadère, cor abaissé et main ouverte.

Fichiers de production, sous `app/public/assets/illustrations/` : `hero-maira-v1.webp`, `hero-elem-v1.webp`, `hero-eshara-v1.webp`, `hero-hador-v1.webp`, `hero-tirsa-v1.webp`. Tous en **768 × 960**, 191 558 à 231 154 octets chacun. Sources PNG copiées sans écrasement sous `app/work/hero-portraits-2026-10-30/originals/hero-{id}-v1.png`. Les sorties originales dans le dossier generated_images de Codex restent conservées. Le script `app/scripts/prepare-hero-portraits.cjs` copie les originaux et encode les WebP (Sharp, qualité 88), sans modifier le contenu peint ; aucune dépendance d’exécution ajoutée.

## Intégration

Manifeste héroïque distinct `infrastructure/hero-illustrations.js`. `cardIllustrationKey` choisit le nouveau portrait pour une carte ayant un `heroId` connu, y compris si son identifiant d’instance diffère. Les membres ordinaires gardent leurs clés `card-m*` et leurs fichiers existants. Cette résolution partagée couvre sélection, jeton possédé, membre affecté et fiche de détail. Une identité héroïque inconnue conserve le repli normal. Les règles, sauvegardes et statistiques ne changent pas.

Les cadres de bronze restent en CSS. Suppression du zoom spécial de Maïra, qui compensait les coins blancs de son ancien portrait ; les cinq nouvelles images rectangulaires remplissent leur cadre. Cadrage des portraits héroïques en jeton centré à 25 % de la hauteur pour conserver le visage.

## Vérifications

Six tests ciblés réussis : résolution héroïque/ordinaire, instances, cinq fichiers WebP distincts et conformes aux empreintes de provenance, portraits ordinaires différents et conservés, catalogue existant et architecture. Aucune suite générale ni simulation d’équilibrage relancée pour ce lot visuel.

Contrôle Edge isolé en **1140/825/390 px** : cinq nouvelles images présentes et décodées dans la galerie, retour conservant les choix, clavier, départ avec la bonne identité, fiche d’Eshara avec le portrait héroïque, membre ordinaire gardant sa clé, consultation sans mutation. Sauvegarde de voyage rapide de test identique, aucun enregistrement avant départ, zéro erreur JS/HTTP et aucun débordement horizontal. Captures bureau/mobile/fiche inspectées. Preuves : `app/work/hero-portraits-2026-10-30/ui/` ; commande `hero-selection-ui.cjs` avec `CANAAN_HERO_SELECTION_OUT=work/hero-portraits-2026-10-30/ui` et `CANAAN_HERO_PORTRAITS_CHECK=1`.

Sources web actualisées ; ZIP Windows non reconstruit. Les anciens portraits et les captures du précédent lot sont conservés.
