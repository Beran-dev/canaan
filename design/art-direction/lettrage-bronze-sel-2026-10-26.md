# Grand lettrage — bronze et sel

La grande police précédente est remplacée à la demande du porteur du projet. Le nom CANAAN utilise désormais des capitales massives à terminaisons taillées, sans les longues arabesques de Cinzel Decorative.

## Rendu intégré

- **Cinzel variable**, graisse 800 sur l'accueil, 700 dans l'en-tête du plateau.
- Accueil : matière bronze existante découpée dans les lettres, patine cuivrée/olive, petites incrustations ivoire et stries claires évoquant le sel, contour sombre et relief léger.
- En-tête : ivoire salin, ombre bronze, effet simplifié pour les petits caractères.
- Couleur unie de secours lorsque la découpe de fond n'est pas disponible ; texte plein en mode de contraste forcé.

Le titre reste du texte HTML sélectionnable et accessible. Aucune image de mot n'est générée. Le grain et les incrustations viennent du CSS et de la texture de bronze validée ; les assets existants ne sont pas modifiés. Alegreya/Alegreya Sans pour les titres de lecture, cartes, règles et chiffres restent conservées.

Source officielle de la police : [Google Fonts — Cinzel](https://github.com/google/fonts/tree/main/ofl/cinzel). Fichier TTF inchangé et licence OFL dans `app/public/assets/fonts/cinzel/`, URL et empreinte dans SOURCES.json. Ancien fichier Cinzel Decorative conservé, mais sans déclaration CSS ni préchargement actif. Six faces actives ; sept fichiers TTF conservés dans la distribution.

## Vérification

Contrôle ciblé de l'accueil et du plateau en 1280×900, 1103×850, 900×720 et 390×690 : vraie police Cinzel rendue, graisses 800/700, titre et en-tête bornés, aucun débordement horizontal. Mode de contraste forcé vérifié en 390 px : lettres opaques lisibles. Captures inspectées ; zéro erreur JS, fichier manquant ou requête externe.

Preuves : `app/work/bronze-lettering-2026-10-26/smoke.json`, captures et `desktop/`. Pas de suite générale ni simulation pour ce lot de style. Les contrôles du reste de la typographie sont décrits dans [le lot précédent](typographie-2026-10-26.md).

Windows 0.3.3 : Cinzel réellement utilisée dans l'exécutable sur profil isolé ; six faces locales chargées hors ligne sans erreur. ASAR comparé aux sources, sept fichiers de police conservés, licences et illustrations ; ZIP comparé à l'exécutable testé, trois documents inclus. Distribution : `app/out/bronze-lettering-0.3.3/make/zip/win32/x64/Canaan-win32-x64-0.3.3.zip`. Téléphone physique et autre machine non vérifiés.
