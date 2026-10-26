# Reprise des illustrations trop proches — 26 octobre 2026

Le premier catalogue contient des fichiers distincts mais conserve trop souvent les mêmes visages en buste, caravanes de dos et horizons dorés. Une empreinte de fichier ne permet pas de détecter ces ressemblances de composition.

38 illustrations ont été redessinées avec l'outil intégré **image_gen.imagegen** : 12 personnages, 21 objectifs, 4 pouvoirs et un équipement. Les 83 autres fichiers sont strictement inchangés, vérifiés par SHA256. Les règles, sauvegardes et géométries de l'interface sont conservées.

## Choix de différenciation

- Personnages : profils, poses au travail, âges, chevelures, tenues et éclairages contrastés. L'Éclaireuse des lueurs porte une lanterne dans la nuit ; le Guide des roseaux a un large chapeau tressé ; la Cordière noue sa corde ; le Porteur des salines se penche sous un bloc de sel.
- Principaux : Marais en vue aérienne, Défilé vu depuis une grotte, piste de l'Oasis au clair de lune, porte souterraine des Ruines, crête enneigée, Canaan vu depuis le fleuve.
- Autels : arbre creux, niche de falaise, encens dans les dunes, tête de statue enfouie, monolithe sous la neige et serment au-dessus d'un bassin. Les colonnes et bannières ne se répètent plus dans cette série.
- Ressources des lieux : lentilles d'eau en gros plan, collecte dans des outres suspendues, citerne souterraine, source glaciaire, jarres d'un grenier intérieur, provisions suspendues, archives vues du dessus et excavation en spirale.
- Pouvoirs et équipement : cor d'appel, plateau divinatoire, retour sous la tente, soin d'un bras et cuirasse à javelots. L'équipement Guerre se distingue du bouclier de protection.

Les choix ont été comparés côte à côte en petites images, avec les recadrages ronds des cartes. Deux reprises supplémentaires ont été retenues après le premier périmètre de 36 images : Éclaireuse des lueurs et Lecture des signes.

## Fichiers et provenance

Images intégrées dans `app/public/assets/illustrations/`, mêmes identifiants et fichiers WebP que précédemment. Catalogue total actuel : 121 images, 17 262 650 octets. Les [38 prompts exacts et empreintes avant/après](distinction-illustrations-2026-10-26.json) documentent cette reprise ; le catalogue général est actualisé dans `illustrations-2026-10-26.json`.

Sources et images antérieures : `app/work/art-distinction-2026-10-26/before/` ; nouvelles sorties PNG : `generated/` du même dossier, également copiées dans le répertoire d'originaux du catalogue. Planches comparatives : `comparaison-1.png` à `comparaison-7.png`. Aucune génération CLI/API, ni remplacement par de simples changements de couleur ou recadrages.

## Vérification et distribution

Deux tests ciblés du catalogue passent. Le contrôle d'installation confirme 38 fichiers remplacés et 83 fichiers inchangés. UI sur profil isolé en 1103/704/390 px, sept régions, offres, détails et infobulles : aucune image manquante ni erreur JavaScript. Les planches comparatives et les nouvelles compositions ont été inspectées ; les captures du plateau confirment leur utilisation dans le jeu. Preuves : `app/work/art-distinction-2026-10-26/ui/`.

Windows 0.3.1 : `app/out/illustrated-0.3.1/make/zip/win32/x64/Canaan-win32-x64-0.3.1.zip`. Exécutable lancé sur un profil séparé : 121 illustrations décodées hors ligne, aucune erreur JS ni requête externe. ASAR comparé aux sources et images actuelles, PNG et outils exclus. ZIP et trois documents comparés à l'exécutable testé. Preuves : `app/work/art-distinction-2026-10-26/desktop/`.

Pas de nouvelle simulation ou suite moteur générale pour ce lot d'assets. Pas d'essai sur une autre machine ni téléphone physique. La différenciation visuelle reste un jugement artistique, pas une garantie mesurée par les tests automatisés.
