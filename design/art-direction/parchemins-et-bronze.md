# Parchemins et jetons — 25 octobre 2026

Direction demandée et draft validé par le porteur du projet : les objectifs deviennent des parchemins déroulés, les cartes des jetons de bronze. Les récompenses sont montrées par des icônes et quantités ; explication au survol, au focus clavier ou au clic/toucher. Les bonus conditionnels restent distincts et signalés lorsqu'ils ont expiré.

Les valeurs et textes restent du HTML dynamique. Les textures ne portent aucun texte ni règle. Aucun changement au moteur, aux sauvegardes ou au nombre de participants. Les offres de cartes réemploient les jetons ; refus, consultation du plateau, coûts et épuisement restent conservés.

Décision utilisateur pour les fenêtres très étroites : autoriser le défilement plutôt que paginer les objectifs. À 620 px de largeur ou moins, le plateau défile verticalement, avec main et fin de tour fixes ; les quatre secondaires restent présents. Sur les autres fenêtres, le plateau reste fixe. La main reste navigable horizontalement et les jetons peuvent se superposer sur les fenêtres plus larges.

## Assets de production

Générés avec l'outil intégré imagegen, sans recours au CLI, puis copiés dans le projet :

- `app/public/assets/ui/parchment-scroll.png` : RGBA 1536 × 1024, bords transparents, centre clair sans texte.
- `app/public/assets/ui/bronze-medallion.png` : RGBA 1254 × 1254, contour transparent ; portrait et valeurs placés par-dessus en HTML/CSS.

Les illustrations validées existantes (paysage, portraits) sont conservées. La planche conceptuelle ne définit ni les gains, ni les PV, ni des emplacements limitant les participants. Cette intégration conserve les portraits du jeu et ne reproduit pas les bols décoratifs de la maquette.

## Prompts de production

Parchemin :

> Production UI asset for Canaan ancient Levant caravan strategy game, matching matte painterly bronze-and-salt art direction. A SINGLE blank unrolled ivory parchment scroll seen perfectly straight-on, landscape ratio 3:2, fills 95 percent of canvas. Fully transparent outside silhouette. Two very slim vertical rolled parchment ends left and right, small restrained worn bronze endcaps, uneven natural fibrous top and bottom edges, warm cream pale center almost uniform with extremely subtle grain. The center 80 percent must remain clean and bright for dark interface text, no marks, no drawings, no letters, no symbols. Restrained age and staining concentrated only in the edges, not distressed or burnt. Soft contact shadow close to edges, no environment, no perspective, no tabletop, no other objects. This is a reusable nine-slice UI background that will be stretched, keep rolled ends thin and content region generous. Beautiful tactile material, hand-painted muted realism, not medieval fantasy ornate.

Médaillon :

> Production UI asset for Canaan ancient Levant caravan strategy game, matte painterly bronze-and-salt art direction. A SINGLE perfectly circular heavy bronze medallion face seen precisely front-on, fills 95 percent square canvas, fully transparent outside circular silhouette. Broad beautiful hammered bronze rim, restrained concentric engraved rings and a fine simple geometric border, worn warm golden edges, dark brown bronze recesses, subtle oxidized turquoise hints in crevices. Inner central disc plain matte dark bronze, clean, no portrait, no symbols, no text, no letters, no numbers, no animals. The rim should occupy only outer 12 percent of radius, leaving very large flat center that will be covered by a portrait in the UI. Soft short contact shadow, consistent light from upper left, high quality tactile painted metal, not shiny gold, not modern casino chip, not fantasy coin pile, no environment. Single reusable UI frame asset.

La transparence a été demandée explicitement et vérifiée dans les PNG. Les textures sont étirées par CSS ; aucun découpage d'une capture ni remplacement des assets précédemment validés.

## Registre des ressources — 26 octobre

Sur demande, le parchemin du panneau de droite est désormais déroulé verticalement, avec les rouleaux en haut et en bas. La rotation porte sur un pseudo-élément décoratif, jamais sur le texte ou les commandes. Le même asset validé est conservé ; dimensions transposées et tranches fixes via CSS pour respecter les marges en bureau et petit écran. Vérification ciblée : quatre formats, commandes accessibles et pioche/journal ouverts/fermés, zéro erreur JS. Sources : app/src/ui/styles/resource-parchment.css ; preuves : app/work/resource-parchment-2026-10-26/. Intégré au web et à Windows 0.3.4, avec l'accroche « Forgez votre chemin. ».
