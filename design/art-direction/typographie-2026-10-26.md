# Typographie — le bronze et le sel

Le grand lettrage de ce premier lot a été remplacé par [des capitales massives en bronze et sel](lettrage-bronze-sel-2026-10-26.md), intégrées dans 0.3.3. Les familles de lecture et les autres réglages ci-dessous sont conservés.

Demande du 26 octobre : rapprocher les polices du thème du jeu, avec de la fantaisie et une lecture préservée. Implémentation dans `app/src/ui/styles/typography.css`, chargée après les styles de matière. Aucun changement de règles, de sauvegarde ou de contenu des cartes.

## Répartition

- **Cinzel Decorative Regular** pour CANAAN et le petit logotype du plateau : capitales gravées, terminaisons ornementales. Espacement et taille réduits en petit écran.
- **Alegreya**, romain à graisse variable, pour les titres, noms de cartes, caravanes et boutons principaux. Graisses 500/600 pour renforcer les petits libellés. Italique véritable pour le sous-titre de l'accueil et les devises des caravanes.
- **Alegreya Sans**, Regular/Medium/Bold, pour les règles, textes techniques, navigation, champs et compteurs. Chiffres alignés et à hauteur de capitales dans les valeurs ; pas de chiffres décoratifs dans les seuils.

L'accueil reçoit une petite règle gravée sous le titre, sans texte ni information ajoutés. Les règles et menaces gardent leurs symboles et leurs couleurs. La navigation est légèrement agrandie. Les dialogues d'aide ont désormais une bordure de parchemin fixe : titre et bouton restent dans le papier, seul le texte long défile.

## Sources et licences

Les six fichiers TTF sont **embarqués localement**, sans service de polices ou requête externe à l'exécution. Sources officielles : [Cinzel Decorative](https://github.com/google/fonts/tree/main/ofl/cinzeldecorative), [Alegreya](https://github.com/google/fonts/tree/main/ofl/alegreya), [Alegreya Sans](https://github.com/google/fonts/tree/main/ofl/alegreyasans).

Fichiers inchangés sous licence SIL Open Font License 1.1, chaque OFL.txt fourni avec sa famille dans `app/public/assets/fonts/`. Copyrights conservés : Natanael Gama pour Cinzel ; auteurs des projets Alegreya et Alegreya Sans pour les deux autres familles. URLs exactes et empreintes de téléchargement : `app/public/assets/fonts/SOURCES.json`. Six fichiers de police, 1 706 820 octets ; aucun sous-ensemble ou dessin de glyphe modifié.

## Vérification

36 vues sur profil isolé : accueil, paramètres, préparatifs, plateau, détail d'objectif, règles, trajet, camp et bilan aux formats 1280×900, 1103×850, 900×720 et 390×690. Polices attendues réellement utilisées, contrôlées via les noms des polices rendues du navigateur ; accents français, Œ/œ et largeur égale des séries de chiffres vérifiés. Aucun débordement horizontal des panneaux ou du document, aucun dépassement vertical des contenus d'objectifs mesurés. Titre et bouton des détails dans les marges intérieures du parchemin. Captures inspectées en grand et petit écran.

Preuves : `app/work/typography-2026-10-26/smoke.json`, `font-probe.json` et captures. Scripts : `typography-smoke.cjs` et `typography-desktop-smoke.cjs`. Pas de suite moteur ni de simulation pour ce lot de styles.

Windows 0.3.2 : six polices chargées hors ligne et véritablement utilisées dans l'exécutable, vérifié sur profil séparé ; zéro ressource manquante, erreur JS et requête externe. ASAR comparé aux sources, polices, licences et 121 illustrations ; ZIP comparé à l'exécutable testé. Les polices et la retouche du Porteur des blessés sans voile sont incluses. Preuves dans `app/work/typography-2026-10-26/desktop/`.

Distribution : `app/out/typography-0.3.2/make/zip/win32/x64/Canaan-win32-x64-0.3.2.zip`. Les archives précédentes sont conservées. Autre machine et téléphone physique non vérifiés ; l'appréciation esthétique reste à confirmer avec les joueurs.
