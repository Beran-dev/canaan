# Canaan 0.4.0 — clôture du lot narratif

28 octobre 2026. Cette livraison termine les [noms et la géographie](integration-noms-geographie-2026-10-28.md), complète les fiches et prépare une version Windows pour les testeurs. Règles de voyage **journey.8 inchangées**.

## Résultat

- Fiches communes pour les 30 personnages, 12 pouvoirs et 64 objectifs : nom affiché, fonction si pertinente, illustration, texte d’ambiance et règles réelles.
- Équipement porté : nom, illustration, bonus et texte d’ambiance de l’une des trois familles.
- Les détails des objectifs depuis le plateau et depuis le bilan utilisent le même composant. Les gains et dangers viennent de la même lecture que le survol ; les préparatifs et groupes engagés sont consultables.
- Titre et bouton Reprendre restent fixes. Seule la zone de lecture défile ; la consultation et sa fermeture ne modifient ni la partie ni sa sauvegarde.
- Les nouveaux noms, la carte géographique, les illustrations et les finitions précédentes font partie du client Windows.
- LISEZ-MOI, guide et fiche de test sont actualisés en 0.4.0. Quelques questions facultatives portent sur les prénoms, les lieux et les récits retenus.

Le contenu narratif reste facultatif et ne déclenche aucun gain, choix ou acquittement automatique.

## Distribution

Archive à distribuer : `app/out/narrative-0.4.0-r1/make/zip/win32/x64/Canaan-win32-x64-0.4.0.zip`.

Taille : **219 718 606 octets**. SHA256 : `eb44effe980bc37b1083733f6f992bf0a04d4bb36d52c7cfcdce6e6d8503d126`.

Exécutable : `app/out/narrative-0.4.0-r1/Canaan-win32-x64/Canaan.exe`. Extraire entièrement le ZIP avant de lancer le jeu. Anciennes distributions et archives candidates conservées.

Le numéro du client passe de 0.3.4 à 0.4.0 ; le ruleset reste journey.8, avec les variantes de difficulté déjà existantes. Les définitions du moteur, identifiants et commandes ne sont pas renommés. Aucune migration de sauvegarde silencieuse.

## Contrôles

**Web** : 135 fiches de cartes (42 définitions et trois cas équipés, dans trois formats) et 192 fiches d’objectifs (64 × 3). Formats 1140/825 × 850 et 390 × 690. Noms, fonctions, textes, bonus et conditions confrontés aux catalogues et au survol ; titre/fermeture bornés et immobiles pendant le défilement, absence de débordement horizontal, données inchangées après consultation. Captures inspectées ; zéro erreur JS/HTTP.

**Tests ciblés** : 13 tests réussis couvrant noms, architecture, récompenses, types d’objectifs et chemins sécurisés de l’enveloppe Electron. Syntaxe des modules modifiés vérifiée. Pas de nouvelle simulation ou suite moteur générale, aucune règle n’ayant changé.

**Windows réel** : lancement de l’exécutable avec un dossier de profil créé sous work/, distinct du profil utilisateur. Ancienne sauvegarde journey.8 de référence reprise, fermeture et relancement : même sauvegarde et même état. Fiches d’un membre et du barrage ouvertes par l’interface ; consultation en lecture seule ; affectation réelle avec animation. Les 121 illustrations se décodent hors ligne, aucune requête externe ni erreur JS/HTTP. Les mêmes 327 fiches sont vérifiées dans l’exécutable, sur les trois formats.

**Archive** : comparaison des 325 fichiers de src/public/desktop et index.html au manifeste de construction. Métadonnées utiles de package.json conformes ; champs de développement nettoyés par le packager. Sources de développement exclues du paquet. Trois documents extérieurs à l’ASAR identiques aux sources. ZIP contrôlé par CRC ; ASAR, exécutable et trois documents identiques à l’application testée.

Un fichier d’animation du dossier partagé ayant changé pendant la première construction, une nouvelle coupe des sources a été enregistrée, sans annuler ces changements. Une dernière reconstruction inclut les corrections des références de version dans les documents de test. Les archives candidates ne sont pas à distribuer.

## Preuves et limites

Preuves dans `app/work/narrative-release-0.4.0/` : web/, release-desktop/, source-manifest.json, package.json et zip-release.json. Coupe des sources enregistrée le 28 octobre à 20:28:29 UTC ; aucune divergence ultérieure relevée à la vérification du paquet. Scripts : detail-sheets-smoke.cjs, detail-sheets-checks.cjs, narrative-release-smoke.cjs et verify-narrative-package.mjs.

Les contrôles de construction nécessitaient les outils déjà installés et le cache Electron accessibles hors bac à sable. Ils n’ont pas utilisé le profil de partie réel.

Une autre machine Windows et un téléphone physique restent à vérifier. Les contrôles techniques ne valident ni l’attachement aux personnages, ni la mémorisation des lieux, ni le plaisir de jeu : la prochaine étape est une expédition humaine sans accompagnement.
