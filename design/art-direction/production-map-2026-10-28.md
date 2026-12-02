# Carte de production dans le parchemin — 28 octobre 2026

Carte illustrée intégrée au web et à **Windows 0.4.1**, en remplacement visuel du schéma vectoriel de travail. L’ancien SVG et la carte documentaire restent conservés.

## Asset et direction

Fond : `app/public/assets/ui/journey-terrain-painted-v1.webp`, 1787 × 880, **788 030 octets**, avec alpha. Terrain dessiné à l’encre sépia, lavis minéraux et volumes de cartographie ancienne ; les bords s’effacent dans le parchemin existant. Aucun second rouleau, cadre ou rectangle de papier peint dans l’asset.

Les sept régions et les deux bassins distincts suivent la géographie de travail. Le lieu d’origine n’est pas figuré. Reliefs, eau, marais, oasis et villes sont illustrés ; les noms, sous-titres, positions et neuf liaisons restent des éléments SVG natifs de l’interface. Les labels demeurent nets et la couleur du parcours peut évoluer avec la partie.

Image créée avec le **tool intégré image_gen**, fond transparent demandé explicitement. Références : guide spatial rendu depuis le SVG documentaire et texture du parchemin existant. Les deux images ont été inspectées avant génération. Pas de retouche peinte manuelle ; conversion PNG → WebP qualité 90/alphaQuality 100 uniquement. [Prompt complet et provenance](production-map-2026-10-28.json).

Source PNG originale copiée dans `app/work/production-map-2026-10-28/terrain-original.png`, source de génération conservée. SHA256 du WebP : `cd4bd7cdd2c73bff3075c0080ab639f2304296049b5cb4065a75ad7c24a50dd8`.

## Intégration et contrôles

JourneyMap charge le fond transparent à la place du schéma. GEOGRAPHY reçoit seulement les noms courts et types de paysages pour les labels. Coordonnées, graphe et IDs inchangés ; routes proposées, parcourues et position courante conservées. Le parchemin conserve ses bordures fixes. La carte peut défiler horizontalement sur petit écran, centrée sur la région courante ; aucun débordement horizontal de la page.

**Huit tests ciblés réussis** (noms, géométrie et architecture). Syntaxe des modules modifiés vérifiée. Aucun changement de règle, de sauvegarde ou de trajectoire ; pas de simulation ni suite moteur générale.

**Web et exécutable Windows** : 21 vues chacun (sept régions × 1140/825/390 px ; mobile 390 × 690). Image décodée, sept noms SVG dans la carte, neuf liaisons, position actuelle, destinations choisies au pointeur, données de présentation conservées et page sans débordement. Captures du parchemin inspectées. Dans l’exécutable : profil de test séparé, sauvegarde inchangée, aucune erreur JS/HTTP ou requête externe.

Preuves : `app/work/production-map-2026-10-28/ui/`, `desktop/` et `release/`. Scripts : production-map-smoke.cjs, production-map-checks.cjs et production-map-desktop-smoke.cjs. Les versions précédentes du client ne sont pas modifiées.

## Distribution

`app/out/production-map-0.4.1/make/zip/win32/x64/Canaan-win32-x64-0.4.1.zip` — **220 507 527 octets**.

SHA256 : `1f29f7f5c5cabf39a5127c094bf40332ee473fd4fefd5eadca253272da5fa0c8`.

326 fichiers du runtime comparés au manifeste de construction ; métadonnées de production et trois documents vérifiés. ZIP contrôlé par CRC ; ASAR, exécutable et documents comparés à l’application testée. Exécution hors ligne et profil isolé confirmés. Sur une autre machine Windows ou un téléphone physique, le rendu reste à vérifier.
