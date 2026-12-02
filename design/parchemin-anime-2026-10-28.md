# Ouverture des récits — Windows 0.4.3

Le parchemin du prologue et celui des sept récits de région s’ouvrent du centre vers les bords en 1,1 seconde. Deux rouleaux accompagnent le mouvement ; l’encre apparaît progressivement après 350 ms. L’image de parchemin existante est réutilisée, sans modification d’asset. Les épilogues disposent désormais de leur propre feuille dans le camp et le bilan.

L’espace complet est réservé dès l’apparition : aucun redimensionnement de la page ou déplacement des commandes pendant l’ouverture. Les commandes restent utilisables immédiatement. Le réglage système `prefers-reduced-motion: reduce` affiche directement la feuille et le texte sans rouleaux animés. Le contrôleur garde seulement une clé de présentation en mémoire : soins, pagination et rafraîchissements du même récit ne relancent pas l’ouverture. Une nouvelle expédition réinitialise cette clé. Aucun changement de règles, de textes, de commandes ou de sauvegarde (journey.8).

Sources : `app/src/ui/v2/JourneyStory.js`, `V2App.js` et `app/src/ui/styles/journey-stories.css`. Animation CSS avec découpe progressive, sans déformer les caractères. Contrôles partagés dans `app/scripts/scroll-animation-checks.cjs` et `journey-stories-checks.cjs`.

Vérifications : quatre tests ciblés et syntaxe du contrôleur ; neuf ouvertures et neuf vues en mouvement réduit en 1140/825/390 px sur le web puis dans Windows. Échantillonnage aux instants 0/400/1200 ms : dimensions et position constantes, découpe évolutive, texte entièrement visible à la fin ; captures d’ouverture et de lecture inspectées. Le contrôle des récits conserve 3 prologues, 18 camps et 3 bilans par environnement, reprise au camp et sauvegarde identique. Pagination réelle du camp contrôlée dans Windows : aucune nouvelle ouverture. Zéro erreur JS/HTTP et aucune requête externe de l’exécutable. Profil de test isolé ; partie utilisateur préservée. 330 fichiers embarqués comparés au manifeste, aucun écart.

Preuves : `app/work/scroll-animation-2026-10-28/`. Archive : `app/out/scroll-animation-0.4.3/make/zip/win32/x64/Canaan-win32-x64-0.4.3.zip`. Anciennes archives conservées. Le ressenti de la durée reste à confirmer par les testeurs.

ZIP contrôlé : CRC valide ; exécutable, ASAR et trois documents identiques à la version testée. 220510997 octets ; SHA-256 `8e2e31767047a9ae64cb8cde3b5376a9fcc051540b02575ba6b2b793940fc3d7`.


## Correction après retour utilisateur — Windows 0.4.4

La 0.4.3 présentait des rouleaux artificiels décalés du bord révélé, du texte visible pendant sa découpe et un cadre de prologue indépendant du mouvement. Les contrôles initiaux portaient sur la géométrie et la visibilité finale ; ils n’avaient pas suffisamment couvert la cohérence visuelle pendant l’ouverture.

La correction retire les rouleaux ajoutés et le masque de découpe. Le parchemin existant, cadre compris, s’ouvre sur son propre calque en 900 ms. Le texte reste immobile et invisible pendant ce mouvement, puis apparaît en 400 ms. Le cadre du prologue utilise les mêmes tranches d’image que la feuille statique ; aucun doublon, aucune extrémité coupée par le conteneur. Les dimensions réservées, commandes immédiates, absence de relance au camp et mouvement réduit sont conservés. Aucun asset modifié, aucune règle ni sauvegarde modifiée.

Contrôles de correction : neuf ouvertures et neuf vues en mouvement réduit, 24 vues narratives en trois formats ; échantillons 0/450/900/1400 ms, captures 180/450/1100 ms. Dimensions et position constantes, texte absent jusqu’à la fin de l’ouverture puis entièrement visible. Windows 0.4.4 contrôlé dans un profil isolé, pagination sans relance et sauvegarde inchangée. Captures intermédiaires inspectées ; zéro erreur JS/HTTP ou requête externe. 330 fichiers identiques au manifeste. Les premiers contrôles web ont révélé le cadre fixe puis ses extrémités coupées ; ils ont conduit aux corrections avant le contrôle final de l’exécutable.

Preuves finales : `app/work/scroll-animation-fix-2026-10-28/`. Archive actuelle : `app/out/scroll-animation-fix-0.4.4/make/zip/win32/x64/Canaan-win32-x64-0.4.4.zip`. Les preuves et archives 0.4.3 restent historiques.

ZIP 0.4.4 contrôlé : CRC valide, exécutable/ASAR/documents identiques ; 220511093 octets ; SHA-256 `f1b53583fcad323f6a1f6dfe404ffc8992f80336b5616eb78766760a7cc8c1ac`.
