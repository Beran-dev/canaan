# Canaan — état de reprise

Mis à jour le 27 octobre 2026. Point d’entrée court ; les anciens comptes rendus restent historiques. Les vérifications ci-dessous sont celles du dernier lot, pas des contrôles relancés à chaque reprise.

## Ce qui est livré

**Direction narrative cadrée, corpus partiellement intégré** : [principes des textes d’ambiance](../design/narration-principes.md) et [109 propositions](../design/narration-corpus.md) couvrant 30 personnages, 12 pouvoirs, trois familles d’équipements et 64 objectifs du voyage journey.8. Exode à la cause mystérieuse, danger et pesanteur mêlés d’espoir ; une à deux phrases incarnées, destinées aux détails près des illustrations. Couverture comparée aux définitions actives : 109/109, titres conformes, aucun identifiant ou texte dupliqué. Cartes et équipements intégrés aux panneaux de survol ; objectifs non intégrés. Le lot éditorial initial ne modifiait pas le code ; les contrôles UI de l’intégration sont consignés ci-dessous.

**Campagne en conception, non implémentée** : décisions regroupées dans [design/campagne-decisions-2026-10-27.md](../design/campagne-decisions-2026-10-27.md). Référence pour héros/échec standard et Ironman, bénédictions persistantes, deux équipements, XP/promotions immédiates, famine révisée et halte à activité unique. Ces arbitrages ne décrivent pas encore les règles exécutées par le solo actuel.

Code actif dans app/ : JavaScript ES natif, moteur pur, sessions et composants séparés. Voyage à cinq étapes : Salines → Marais ou Défilé → Oasis ou Cité ensevelie → Hauts plateaux → Canaan. Trois caravanes ; recrutement régional, équipements, talents et pouvoirs de soutien.

Difficultés sélectionnables : Normal (camp 4 soins/+3 vivres), Difficile (2/+1), Très difficile (0/0). Récompenses de soins/vivres des lieux et récupération des épuisés à 1 PV conservées. Graine aléatoire par défaut, saisie facultative, sauvegarde du mode et de la graine, rejeu depuis le bilan. Bilan détaillé, groupes et préparatifs consultables, export JSON local. Sept soutiens proposés aux autels : Baume des voyageurs et Feu de veille, puis les cinq outils tactiques du lot décrit ci-dessous. Talent Intendant : +1 vivre au premier succès de ravitaillement avec un Intendant par région, bonus commun non cumulatif.

Affectations irréversibles, plafonds de membres supprimés. Main renouvelée à cinq ; récupérations après renouvellement. Recrues et pouvoirs gagnés vont dans la défausse. Famine 1/2/4, sans avertissement des victimes, réinitialisée à la région suivante. Blessure globale du principal à chaque tour non victorieux. Carte initiale de 17 cartes, effectif dynamique ensuite.


## Gravures bleues des cartes à effet — 27 octobre

Nouvel asset bronze-medallion-runes-blue.png généré avec image_gen depuis le médaillon original conservé. Lumière bleue dans les gravures triangulaires et points ; matière bronze conservée pour distinguer la future rareté de l'effet spécial. Variante dorée écartée. Intégré au composant partagé TokenFace (main et offres), pour pouvoirs, talents et équipements. Ancien masque de surbrillance retiré. Prompt et provenance : design/art-direction/runes-bleues-2026-10-27.json.

Contrôle UI isolé en 1103 et 390 px : carte ordinaire, talent, équipement et pouvoir, chargement des images, absence de masque et zéro erreur JS/HTTP. Captures et preuve : app/work/blue-runes-2026-10-27/. Règles et sauvegardes inchangées ; ZIP Windows 0.3.4 non reconstruit pour cette retouche.


## Stèle principale et pouvoirs hexagonaux — 27 octobre

Intégrés au web : fond calcaire sans texte avec frise gravée et caravane en bas-relief pour le principal ; pouvoirs en bronze hexagonal, gravures bleues, illustration découpée en hexagone. Membres ronds conservés ; composant partagé main/offres et clones de glisser-déposer. Bords latéraux des illustrations secondaires fondus par masque CSS. Aucun changement de règles, sauvegarde ni données de rareté. Assets originaux conservés. Prompts image_gen : design/art-direction/stone-and-powers-2026-10-27.json.

Contrôle isolé 1103/914/390 px, cas membre ordinaire/talent/équipement/pouvoir, sources des fonds, chargement et largeur du document ; zéro erreur JS/HTTP, captures inspectées. Preuves : app/work/stone-and-powers-2026-10-27/. Syntaxe TokenFace vérifiée. ZIP Windows 0.3.4 reste antérieur.

## Historique de la proposition : principal en stèle

Ancienne maquette, désormais intégrée via le lot ci-dessus : design/art-direction/proposals/main-stele-2026-10-26.{png,md,json}. Calcaire clair, frise de chevrons gravés, attaches bronze et caravane en bas-relief ; secondaires et registre conservés en parchemin. Capture éditée avec image_gen, inspectée ; les chiffres illustrés ne définissent pas les règles. Une intégration éventuelle doit garder les textes/valeurs en HTML et utiliser un fond sans texte. Code et ZIP 0.3.4 inchangés.

Révision du 27 octobre : bords latéraux des quatre illustrations secondaires fondus dans le parchemin, centre lisible. Nouvelle maquette et prompt : design/art-direction/proposals/main-stele-soft-edges-2026-10-27.{png,json}. Retouche image_gen inspectée, toujours non intégrée ; prévoir un masque alpha latéral en CSS lors de l'intégration. Ancienne proposition conservée.

## Parchemin du registre vertical — 26 octobre

Panneau des ressources orienté dans l'autre sens : rouleaux en haut et en bas. Seul le décor est tourné par un pseudo-élément CSS ; textes et boutons restent droits, disposition et marges conservées, texture validée inchangée. Même principe sur la barre compacte en petit écran. Source : app/src/ui/styles/resource-parchment.css.

Quatre formats 1280×900, 1103×850, 900×720 et 390×690 vérifiés : dimensions du décor transposées, rotation 90°, commandes droites, accessibles au pointeur et bornées, pioche/journal ouverts et fermés, zéro erreur JS. Captures inspectées. Preuves : app/work/resource-parchment-2026-10-26/. Exécutable réel 0.3.4 sur profil séparé : orientation et contenu droit confirmés, polices locales hors ligne, aucune erreur ni requête externe ; sources/ASAR/ZIP comparés. Pas de suite moteur ou simulation, règles/sauvegardes inchangées.

Distribution actuelle : `app/out/resource-parchment-0.3.4/make/zip/win32/x64/Canaan-win32-x64-0.3.4.zip` (206 456 886 octets), incluant l'accroche « Forgez votre chemin. ». Autre machine et téléphone physique non vérifiés ; anciennes archives conservées.

## Grand lettrage bronze et sel — 26 octobre

Accroche d'accueil remplacée ensuite par « Forgez votre chemin. », à la demande utilisateur. Libellé inclus dans Windows 0.3.4 ; le ZIP 0.3.3 conserve l'ancienne accroche. Syntaxe du composant et rendu d'accueil vérifiés.

Grand titre CANAAN remplacé : Cinzel massif (800 à l'accueil, 700 au plateau), matière bronze patinée et incrustations claires de sel. En-tête plus simple en ivoire avec ombre bronze ; textes de lecture inchangés. L'ancien Cinzel Decorative n'est plus chargé. Police locale et OFL conservée, texte HTML accessible, couleur unie de secours et mode contraste forcé. Détails : design/art-direction/lettrage-bronze-sel-2026-10-26.md.

Huit vues ciblées accueil/plateau en 1280/1103/900/390 px et contraste forcé vérifiés : police réelle, graisses, cadrage, aucune ressource manquante ou erreur JS. Windows 0.3.3 lancé sur profil distinct : six faces actives chargées hors ligne, Cinzel réellement utilisée ; ASAR et ZIP comparés aux fichiers contrôlés. Preuves : app/work/bronze-lettering-2026-10-26/. Règles et sauvegardes inchangées ; pas de nouvelle suite moteur ou simulation, autre machine et téléphone physique non vérifiés.

Distribution de ce lot : `app/out/bronze-lettering-0.3.3/make/zip/win32/x64/Canaan-win32-x64-0.3.3.zip` (206 456 518 octets). Anciennes archives conservées.

## Première passe typographique — 26 octobre

Typographie intégrée au web et à Windows 0.3.2 : Cinzel Decorative pour le logotype ornementé, Alegreya pour titres/cartes et italiques, Alegreya Sans pour règles et compteurs avec chiffres alignés. Six polices locales et licences OFL conservées ; aucune requête externe à l'exécution. Styles dans app/src/ui/styles/typography.css ; sources/licences dans app/public/assets/fonts/. Dialogue d'aide remis dans les marges du parchemin avec défilement intérieur. Détails : design/art-direction/typographie-2026-10-26.md.

36 vues contrôlées en 1280×900, 1103×850, 900×720 et 390×690 : aucun débordement horizontal ni erreur JS, polices réelles et accents français vérifiés, chiffres de largeur égale, textes d'objectifs et boutons/titres d'aide bornés. Exécutable réel : six polices locales utilisées hors ligne, sans erreur ni requête externe ; ASAR et ZIP comparés aux fichiers contrôlés, licences incluses. Preuves : app/work/typography-2026-10-26/. Règles et sauvegardes inchangées, pas de suite moteur/simulation pour ce lot ; téléphone physique et autre machine non vérifiés.

Distribution de cette première passe : `app/out/typography-0.3.2/make/zip/win32/x64/Canaan-win32-x64-0.3.2.zip` (206 393 482 octets). Inclut aussi le portrait roux sans voile. Anciennes archives conservées.

## Retouche ponctuelle — Porteur des blessés

Voile blanc retiré du portrait du personnage roux, désormais tête nue ; visage, pose, vêtements et rouleaux conservés. Image intégrée sous card-field-medic.webp, incluse dans le ZIP 0.3.2. Décodage WebP 512×512 vérifié, 120 autres images inchangées par SHA256. Avant/après dans app/work/porteur-sans-voile-2026-10-26/ ; prompt et source dans design/art-direction/porteur-sans-voile-2026-10-26.json. L'archive 0.3.1 contient encore le voile. Aucun changement de règles ou sauvegarde.

## Reprise des illustrations trop proches — 26 octobre

38 images redessinées et intégrées : 12 personnages, 21 objectifs, 4 pouvoirs et un équipement. Les 83 autres fichiers restent identiques par SHA256. Différences de silhouettes, cadrages, actions et lumière ; les principaux ne répètent plus tous une caravane sur fond doré, les autels et points d'eau ont des compositions propres. Règles journey.8, sauvegardes et géométrie inchangées. Détails et prompts : design/art-direction/distinction-illustrations-2026-10-26.{md,json}.

Deux tests ciblés passent ; comparaisons avant/après inspectées, UI isolée 1103/704/390 px, sept régions, offres et détails : aucune image manquante ni erreur JS. Catalogue actuel : 121 WebP, 17 262 650 octets. Anciennes images et PNG conservés dans app/work/art-distinction-2026-10-26/before/. Preuves dans ce même dossier, sous ui/ et desktop/.

Distribution de ce lot : `app/out/illustrated-0.3.1/make/zip/win32/x64/Canaan-win32-x64-0.3.1.zip` (205 553 663 octets). Les 121 images se décodent dans l'exécutable réel hors ligne sur profil séparé ; zéro erreur JS et requête externe. ASAR et ZIP comparés aux fichiers contrôlés, trois documents inclus. Anciennes distributions conservées. Autre machine, téléphone physique et retours humains restent à faire ; pas de nouvelle simulation ni suite moteur générale.

## Premier catalogue illustré — 26 octobre

Catalogue de 121 illustrations : 30 personnages, 12 pouvoirs, 64 objectifs et 15 objets/ressources, dont les trois domaines d'équipement. Images peintes propres aux définitions, communes à la main, aux offres, aux groupes et au camp. Paysages dans le bas des parchemins et dans les détails ; objets en miniatures/infobulles, équipement visible sur son porteur. Douze portraits repris après inspection pour différencier davantage les visages et les âges. Anciens assets conservés, règles journey.8 et sauvegardes inchangées.

Fichiers optimisés WebP : app/public/assets/illustrations/ (18 925 022 octets). Sources PNG et premières variantes conservées dans app/work/illustrations/. Direction, catalogue et prompts : design/art-direction/illustrations-2026-10-26.md et .json. Contrôles ciblés : six tests (couverture, fichiers distincts, architecture, récompenses) ; UI isolée 1103/704/390 px, sept régions, offres et infobulles, aucune ressource manquante ni erreur JS. Planches de tout le catalogue inspectées. Détail illustré corrigé en petit écran : bordures fixes et liste défilante, titre/bouton dans la zone intérieure ; contrôle ciblé supplémentaire réussi. Preuves : app/work/illustrations/ui/. Pas de nouvelle simulation ni suite moteur générale pour ce lot visuel.

Distribution de ce premier lot : `app/out/illustrated-0.3.0/make/zip/win32/x64/Canaan-win32-x64-0.3.0.zip` (207 221 292 octets). Exécutable 0.3.0 lancé sur profil séparé : les 121 WebP se décodent hors ligne, aucune erreur JS ni requête externe. ASAR comparé aux sources/images, PNG de travail exclus ; ZIP et ses trois documents comparés à l'exécutable testé. Preuves : app/work/illustrations/desktop/. Les anciennes distributions sont conservées. Essai sur autre machine et téléphone physique toujours à faire.

## Diversité et adversité — lot précédent

Voyage web passé à **journey.8** : approches irréversibles au premier engagement, raccourcis avec blessures avant récompense, cinq nouveaux pouvoirs tactiques, quatre nouveaux talents/recrues, Tour de guet, Puits, Archives, Balise et Marché. Deux échéances ponctuelles par région (tours 3/5), alarme des pillards même sans engagement et renforts bornés au Défilé. Difficultés, famine, cinq étapes, sept régions et quatre parcours conservés. Détails : `design/diversite-et-adversite.md` ; rapport : `plans/diversite_adversite_2026-10-25.md`.

Nouvelle partie requise : les anciennes sauvegardes sont refusées sans migration, puis archivées sous une clé distincte avant remplacement explicite de l'emplacement actif. Les anciennes références restent présentes. Web et distribution Windows testeurs 0.2.0 actualisés.

## Préparation testeurs — 25 octobre

Distribution de ce lot : `app/out/testers-journey8/make/zip/win32/x64/Canaan-win32-x64-0.2.0.zip`. Règles journey.8, LISEZ-MOI, GUIDE-DE-JEU et TESTER-CANAAN inclus. Guide autonome, questionnaire volontaire et trois parcours comparables ; aucun envoi automatique. Aide corrigée sur les deux ou trois recrues, l'annulation des approches et les contrôles. Aucun réglage de gameplay modifié. Les illustrations du 26 octobre ne sont pas dans cette ancienne archive.

Exécutable packagé contrôlé sur profil isolé : version, aide des trois difficultés en bureau/390 px, reprise exacte d'une approche en attente, affectation et export réel après défaite. Aucune requête externe ni erreur JS capturée. Un test ciblé desktop et contrôles syntaxiques réussis ; pas de nouvelle suite moteur ni simulation. ASAR conforme aux sources, documents présents dans le ZIP, fichiers de développement exclus. Preuves : `app/work/testers-0.2.0/`. Autre machine, téléphone physique et parties humaines restent non vérifiés. Les distributions 0.1.0 ci-dessous sont historiques.

Validation du lot : **166 tests** passent, dont 16 nouveaux scénarios, et 146 modules contrôlés ; deux voyages complets et leurs reprises exactes. Douze simulations ciblées (Bâtisseurs, graines 7/42, deux routes, trois modes), onze victoires du bot et une défaite, tous les états rejoués, deux comparés au moteur ordinaire. Ce ne sont pas des taux humains ni une preuve de difficulté équilibrée. UI sur profils séparés en 1103×850, 704×850 et 390×690 : approches/refus/reprise, dangers, sept soutiens et conservation d'une ancienne sauvegarde ; zéro erreur JS capturée. Preuves : `app/work/diversity/`.

Prochaine priorité : parties humaines avec ces choix et ces dangers, compréhension des coûts, variété des plans et temps passé dans les décisions ; régler ensuite les valeurs. Pas de génération de route, de campagne persistante ni de multijoueur dans ce lot.

## Références et validation

- Règles : design/regles-v2.md, en privilégiant les décisions datées les plus récentes.
- Architecture : app/ARCHITECTURE.md ; livraisons : fin de plans/region_v2_livraison.md.
- DA validée : design/art-direction/README.md et sa planche. Musique de menu avec basse douce ; musique de jeu sans percussion agressive.
- Versions actuelles constatées : journey.8, salt.8, foundation.3. Les relire dans le code avant toute migration. Les anciennes sauvegardes incompatibles restent conservées ; nouvelle partie requise lors d’une rupture.
- Jalon avant diversité (historique) : 147 tests passaient, 133 modules contrôlés. UI vérifiée avec difficulté/graine, reprise, bilan de défaite réel, rejeu, soin en glisser-déposer ; sélection et bilan en cadre de 390 × 690, objectifs paginés sans débordement.
- Simulations historiques avant diversité : work/simulations/2026-10-25/current-mvp-difficulties.json et current-mvp-summary.json ; rapport plans/simulations_mvp_actuel_2026-10-25.md. 720 parties, états finaux rejoués exactement, 12 comparaisons avec le moteur ordinaire.

Résultats historiques journey.7, non transposables au lot actuel (Normal / Difficile / Très difficile) : excellent 100 / 98,3 / 98,3 % ; bon 98,3 / 96,7 / 71,7 % ; moyen 100 / 95 / 53,3 % ; médiocre 51,7 / 28,3 / 13,3 %. Cinq graines, cas corrélés : ne pas en déduire des taux humains ni un classement parfait des politiques. L’ensemble des changements est testé, sans isoler la contribution de chaque mécanique.

## Préférences de collaboration

Lots cohérents, même ambitieux ; avertir avant un travail lourd sans imposer des micro-lots. Vérifications ciblées, pas de suite ni de simulation complète par défaut. Ne pas réclamer une confirmation déjà donnée. Demander un arbitrage pour remettre en cause les décisions de design validées.

## Habillage et distribution (historique récent)

Refonte parchemins/bronze livrée : objectifs en parchemins, main et offres en jetons ronds (portraits existants, domaines/PV/coûts dynamiques). Récompenses en icônes avec quantités et descriptions au survol/focus/clic ; bonus temporaires séparés et marqués expirés. Moteur/règles/sauvegardes inchangés. Exception approuvée par l'utilisateur : à 620 px de largeur ou moins, plateau défilant verticalement, quatre secondaires conservés sans pagination, main et fin de tour fixes. Détails et prompts : `design/art-direction/parchemins-et-bronze.md`.

Nouvelle distribution séparée : `app/out/bronze-parchment/make/zip/win32/x64/Canaan-win32-x64-0.1.0.zip` (la construction n'écrase pas l'exécutable ouvert). Pour reconstruire : définir CANAAN_OUT_DIR=out/bronze-parchment avant `pnpm desktop:make`. L'ancienne archive sous out/make reste historique.

Vérification de cette refonte : 2 tests ciblés sur toutes les récompenses des sept régions et l'expiration exacte des bonus ; syntaxe des composants/scripts vérifiée. Parcours Electron sur profil séparé aux formats 1440×900, 1280×720, 900×700 et 390×690 : aucun débordement des contenus d'objectifs, plateau fixe sur les trois grands formats, défilement réel en 390 px, infobulles dans la fenêtre au focus, clic de récompense sans affectation, affectations clic et drag/drop, pouvoir global au double-clic. Offres de soutien inspectées en grand/étroit, 16 sceaux de récompense rendus, zéro erreur JS capturée. Preuves : `app/work/bronze-parchment/visual-smoke.json` et captures. ZIP 188 248 922 octets ; textures embarquées, fichiers de travail exclus. Pas de suite moteur générale ni de nouvelle simulation ; téléphone physique et retours humains non testés.

Correctif audio Electron : son activé dès l'ouverture sur l'origine desktop canaan:, sans clic, en respectant sourdine et volumes enregistrés. ZIP Windows reconstruit au même chemin. Vérification réelle sans interaction sur profil séparé : musique menu en lecture (temps > 2 s, volume 0,35), puis rechargements avec sourdine et volume nul silencieux ; aucune erreur JavaScript. Preuve : `app/work/electron/audio-smoke.json`. Le navigateur conserve le déverrouillage par interaction. Aucun changement de règles.

Version Windows Electron livrée le 25 octobre : `app/out/make/zip/win32/x64/Canaan-win32-x64-0.1.0.zip` (183 Mo environ). Extraire entièrement puis ouvrir Canaan.exe ; mode d'emploi inclus. Hors ligne, sans serveur, ouverture directe du voyage v2. Profil `%APPDATA%\Canaan` séparé du navigateur, conservé en remplaçant la distribution. Archive non signée ; avertissements Windows possibles. Construction : `pnpm install --frozen-lockfile`, puis `pnpm desktop:make` dans app/. Moteur et règles inchangés.

Contrôles du lot : 7 tests ciblés passent, syntaxe de l'enveloppe/configuration/script vérifiée. Exécutable packagé lancé avec profil de test distinct : plateau, image, décodage musique menu/jeu et effet, fermeture/reprise exacte, défaite réelle en 11 tours et export JSON avec graine/difficulté. Aucune erreur JavaScript capturée ; plateau et bilan inspectés visuellement. Preuves dans `app/work/electron/` (`smoke.json`, captures, bilan-exporte.json). Contenu ASAR et ZIP vérifié : mode d'emploi présent, aucun dossier work/tests/scripts/audio-source/node_modules embarqué. Pas de test sur une autre machine, ni signature, mise à jour automatique ou partie humaine complète.

Voir TODO.md : tests humains et équilibrage sont prioritaires ; le Normal est devenu généreux et le Très difficile reste très accessible à l’heuristique excellente. Ensuite : variété de rencontres/pouvoirs, génération de trajets et accès conditionnels, déblocages. Campagne persistante et concurrence multijoueur ne sont pas implémentées.

## État opérationnel à contrôler, pas à supposer

URL habituelle : http://127.0.0.1:5174/?engine=v2. Serveur principal relancé et HTTP 200 constaté avant l’interruption de la session précédente ; disponibilité non garantie à la reprise. Port 5175 utilisé pour des tests séparés ; n’arrêter un serveur que si sa provenance est établie.

Des fichiers temporaires de tests restaient dans app/work/ lors de cette préparation : ending-test.html, ending-fixture.json, support-test.html, support-fixture.json, mobile-test.html. Ils servent à charger des sauvegardes de test et ne sont pas des fonctionnalités du jeu. Les nettoyer par chemins explicites lorsque plus utiles ; préserver les sauvegardes utilisateur et les résultats de simulations. Ne pas nettoyer récursivement work/.

## Retours graphiques du 25 octobre — main et marges

Correctifs web livrés : noms des jetons masqués uniquement lorsque la main se superpose, révélés au survol/focus ; nom et effet dans une infobulle hors flux. Sceau d'effet spécial pour pouvoirs, talents et équipements ; suppression des descriptions permanentes sous la main. Domaines disposés verticalement à gauche pour rester lisibles sous superposition. Zone d'écriture du principal éloignée des rouleaux ; petits objectifs compactés entre 621 et 1000 px.

Contrôles ciblés sur sources web via Electron et profil jetable : 704×850, 1023×850, 390×850, 1440×850 ; aucun débordement mesuré dans les cinq contenus d'objectifs, infobulles dans la fenêtre, domaines en colonne et aucun texte d'effet permanent sous la main. Zéro erreur JS. Captures et mesures : app/work/bronze-feedback/. Syntaxe des deux modules modifiés vérifiée. Règles inchangées ; ZIP Windows non reconstruit pour ce correctif web.

Ajustement demandé : le sceau d'effet spécial est remplacé par une légère surbrillance fixe des gravures du pourtour, par superposition masquée de la texture bronze existante ; portraits et infobulles conservés. Vérification visuelle sur profil séparé et quatre largeurs, zéro erreur JS ; intensité ensuite atténuée pour garder un effet discret. Aucun asset modifié, ZIP inchangé.

Précision visuelle suivante : la surbrillance utilise maintenant la luminance de la texture existante comme masque, intersectée avec la couronne extérieure, pour éclairer les détails gravés plutôt qu'un anneau uniforme. Fenêtres de détail v2 (objectifs, listes et règles) habillées du parchemin déroulé et bouton bronze ; marges adaptées au mobile. Parcours ciblé refait aux largeurs 704/1023/390/1440 : détails ouverts/fermés, fenêtres dans le viewport, aucun débordement des objectifs ni erreur JS. Captures detail-*.png et mesures dans app/work/bronze-feedback/. ZIP inchangé.

## Menus parchemin et bronze — 25 octobre

Habillage commun ajouté dans app/src/ui/styles/menu-materials.css : accueil, panneaux de sélection de caravane et options d'expédition, trajet/camp, bilan et dialogues (dont paramètres). Panneaux en texture parchemin existante, texte brun lisible, commandes et onglets en bronze avec états de sélection/focus conservés. Marges augmentées pour réserver la zone d'écriture claire ; défilement des écrans de menu lorsque nécessaire en petite fenêtre. Aucun changement de règles ou d'assets.

Vérification finale web via Edge headless isolé : accueil, paramètres, préparatifs, trajet, camp, bilan et onglet objectifs aux formats 1280×800 et 390×690. Aucun débordement horizontal ni erreur JS ; paramètres ouverts/fermés et départ/retour trajet exercés. Camp et bilan rendus avec états de test, sans jouer une campagne complète. Captures et mesures : app/work/menu-materials/ ; script app/scripts/menu-materials-smoke.cjs. ZIP Windows non reconstruit.

## Plateau : lisibilité et espace — 25 octobre

Calque lumineux des gravures placé derrière les compteurs de domaines/PV : leurs fonds restent opaques. Marges latérales du principal augmentées à 50–70 px (32 px mobile). Ressources remplacées par un registre parchemin avec compteurs en bronze, boutons de piles et accès journal ; barre mobile ajustée sans débordement. Grand rectangle de main supprimé, bande ramenée à 204 px pour 850 px de hauteur (158 px sur mobile), espace rendu au plateau.

Vérifications web isolées Edge headless : 1120×850, 704×850, 1280×720, 390×690. Dimensions document exactes, cinq contenus d'objectifs sans débordement, panneau ressources sans débordement y compris mobile, compteurs aux fonds RGB opaques et opacité 1. Infobulles, consultation pioche et affectations au clic vérifiées ; glisser-déposer vérifié en 1120 px. Zéro erreur JS. Preuves : app/work/tabletop-refinements/ ; script app/scripts/tabletop-refinements-smoke.cjs. Aucun changement moteur ni asset, ZIP non reconstruit.

Ajustement accueil : trois actions uniformisées à 340×76 px en 1120 px (302×76 px en 390 px), résumé de sauvegarde conservé. Marges verticales du parchemin portées à 84 px (76 px mobile) pour garder le texte et les boutons dans la partie claire. Contrôle visuel sur session web isolée avec sauvegarde de test ; captures app/work/menu-materials/boutons-{1120,390}.png. ZIP inchangé.

Accueil : commande musique déplacée en icône de notes à côté des paramètres, avec nom accessible et infobulle. Retirée des actions du parchemin ; même déclenchement audio conservé. Syntaxe V2App/icons vérifiée, commandes musique et paramètres exercées en session web isolée 1120/390 px ; captures app/work/menu-materials/musique-icone-*.png.

Seuils d'objectifs secondaires représentés par des pastilles aux mêmes fonds et symboles que les cartes : Guerre rouge, Science bleu, Travail vert. Valeurs courantes/seuils calculés par le présentateur existant ; ET/OU et autres critères conservés, libellés accessibles et au survol. Principal conservé en texte neutre (préparatifs/influence). Bouton Fin du tour déplacé en dernier dans le DOM, sous Lire le journal ; emplacement compact explicite conservé sur mobile. Vérification visuelle et syntaxe ciblées, captures du plateau mises à jour dans app/work/tabletop-refinements/. Règles et ZIP inchangés.

## Déplacement naturel des jetons — 25 octobre

Glisser-déposer de la main remplacé par un geste Pointer Events (module UI TokenDrag.js), sans image de déplacement native du navigateur. Copie visuelle fixe suivant le pointeur, légère inclinaison et ombre ; carte source invisible pendant le geste en conservant son emplacement, voisins stables. Cibles valides mises en évidence. Dépôt hors cible, Échap, interruption tactile/perte de focus rendent la carte à la main ; retour bref respectant prefers-reduced-motion. Dépôt validé via les mêmes commandes d'affectation/pouvoir ; clic, double-clic global et clavier conservés. Balayage horizontal tactile réservé au défilement de la main.

Preuves : app/scripts/token-drag-smoke.cjs, app/work/token-drag/smoke.json et captures piece-soulevee.png / piece-tactile.png. Session web Edge isolée : souris 1120×850 et tactile Chromium émulé 390×690 ; source masquée et draggable=false, état inchangé pendant le geste et après annulation hors cible/Échap/touchCancel, affectation réelle, pouvoir ciblé/global avec moteur réel sur état de test, balayage horizontal et réduction des animations. Zéro erreur JS capturée. Syntaxe des modules vérifiée, 8 tests ciblés existants (global-power/equipment/support-powers) passent. Pas de téléphone physique ni de nouvelle suite générale/simulation ; ZIP non reconstruit.

## Marges réelles des parchemins et commandes discrètes — 25 octobre

Cause des retours de débordement : les fonds de menus étirés faisaient varier la largeur des rouleaux, et le sélecteur `.objective.is-ready .objective-content` écrasait le padding du principal quand il devenait prêt. Préparatifs, camp et trajet utilisent maintenant une bordure de parchemin découpée en CSS (border-image, asset existant inchangé), avec zone intérieure fixe ; champs/grid min-width:0 et colonnes minmax(0,1fr). Principal normal/prêt partage les mêmes paddings latéraux et verticaux, y compris mobile. Le défilement des choix de route reste à l'intérieur de la zone d'écriture.

Flèches de main masquées et désactivées si aucun défilement n'est possible dans leur direction ; mise à jour à la taille et au scroll, emplacements conservés pour éviter les sauts. Gros bouton Lire le journal supprimé, remplacé par une petite icône accessible dans son titre. Fin du tour reste en dernier.

Contrôles : app/scripts/parchment-bounds-smoke.cjs et app/work/parchment-bounds/smoke.json/captures. Web isolé en 1103×850 et 390×690 : préparatifs, camp sain/blessé, choix de route (second choix atteint/cliqué après scroll mobile), principal réellement prêt avec douze membres et marges identiques à l'état normal. Dimensions des enfants vérifiées contre les marges intérieures, pas seulement contre la fenêtre ; contenu principal sans débordement vertical. Flèches initiales et fin de défilement contrôlées, icône journal ouverte/fermée, zéro erreur JS. Syntaxe des trois modules vérifiée. Aucun changement de règles/asset, ZIP non reconstruit.

Retouche du 27 octobre : actions des dialogues alignées, marge supérieure isolée du bouton principal neutralisée dans les groupes ; hauteur commune de 52 px. Contrôle navigateur isolé en 914 et 390 px, sans toucher à la sauvegarde (app/work/dialog-alignment.json).

Renommage des difficultés (27 octobre) : Facile = 4 soins/+3 vivres, Normal = 2/+1, Difficile = 0/0. Identifiants internes normal/hard/extreme et réglages conservés, anciennes sauvegardes compatibles. Guides actualisés ; six tests run-options réussis.

## Lisibilité des objectifs secondaires — 27 octobre

OU mis en évidence ; infobulle top-layer donnant conditions, gains, coût et blessures éventuelles de chaque approche. Phrase « Gains selon l’approche choisie » retirée. Menaces locales et échéances remplacées par des boutons avec icônes, quantités et explication individuelle au survol, focus ou toucher ; échéance affichée avec son effet (ex. T3, −2 vivres). Titres rentrés dans la zone sûre du parchemin, hauteur adaptée aux retours à la ligne. Stèle principale conservée.

Preuves : app/work/objective-signals-2026-10-27/ (1103/1001/914/390 px, interactions OU et deux dangers, cadrage des titres, zéro erreur JS/HTTP) ; quatre tests reward-icons/objective-types réussis, syntaxe des composants vérifiée. Partie utilisateur non touchée ; règles inchangées.

## Registre et lettrage ancien — 27 octobre

IM Fell English remplace Alegreya pour les titres et noms, police locale OFL originale ; lecture des règles et nombres conservée. Quatre cadres SVG et symboles propres aux piles ; commandement en hexagone bronze. Récompenses : icônes nettes et quantités sur le plateau, illustration détaillée dans les infobulles. Documentation : design/art-direction/registre-et-lettrage-2026-10-27.md.

Vérifications : quatre formats, fonte réellement rendue via navigateur, quatre symboles, infobulle illustrée, ouverture/fermeture des quatre piles sur téléphone, zéro erreur JS/HTTP ; deux tests reward-icons réussis. Preuves app/work/engraved-ledger-2026-10-27/. Règles/sauvegardes inchangées, ZIP 0.3.4 antérieur.

## Bonus et dangers séparés — 27 octobre

Objectifs secondaires : bonus/récompenses et états sûrs à gauche sur fond vert (--good), blessures et échéances à droite sur fond rouge (--bad). Quantités, icônes et infobulles conservées ; pas de mutation des règles. Colonnes bornées, badges adaptables aux petits écrans. Contrôle dédié bonus-and-danger-smoke.cjs : 1103/1001/914/390 px, positions et couleurs réelles, absence de chevauchement, interactions et infobulles préservées, zéro erreur JS/HTTP. Preuves app/work/bonus-and-danger-2026-10-27/.

Retouche du 27 octobre : échéance des dangers dans un petit badge sablier + numéro de tour, effet (panier −2) dans le corps de l’indicateur. Contrôle UI isolé quatre tailles et infobulles réussi, captures inspectées ; règles inchangées.

Infobulles des quatre piles ajoutées (survol/focus, clic conservé pour consulter). Explications des retours, blessures persistantes et pertes définitives. Vérification isolée via pile-help-smoke.cjs. Proposition de bénédictions : design/benedictions-expedition.md ; durée de l’expédition validée, mécanique non implémentée.

## Finition responsive et petits symboles — 27 octobre

Choix de caravane compacté sur bureau sans masquer le contenu ; zéro défilement vérifié en 825/1001/1162 × 850. Seuils centrés et jetons bonus/dangers rapprochés des bords, cerclage bronze et badge sablier patiné ; vert/rouge conservés. Vivres : pictogramme et quantité sur une ligne, miniature retirée. Symboles des piles simplifiés (cartes empilées, retour de carte, cœur épuisé, crâne). Captures inspectées et pile-help-smoke.cjs réussi en quatre formats avec infobulles/listes. Preuves : app/work/pile-help-2026-10-27/ et app/work/selection-polish-*.png. Règles/sauvegardes inchangées.

Retouche des grands dialogues (27 octobre) : illustration fondue sur les quatre bords, centre net ; rouleaux latéraux plus larges, espace de lecture réservé. Contrôle isolé du Barrage des pillards en 1254/886/390 × 850, détails ouverts/fermés, aucune erreur JS ni débordement du dialogue. Captures app/work/dialog-material-*.png ; script dialog-material-smoke.cjs. Signalement de blocage annulé par le porteur : consultation du plateau, aucune correction moteur nécessaire.

## Aperçu des membres affectés — 27 octobre

Survol/focus d’un petit jeton : copie agrandie du jeton avec portrait, domaines et PV réels ; effets de talent/équipement dans une bulle adjacente si présents. Petit jeton conservé sur l’objectif. Popover top-layer hors flux, borné à la fenêtre, sans interception du pointeur ; clic conserve la fiche de détail. Contrôle assigned-preview-smoke.cjs sur profil isolé : 1140/825/390 px, membre ordinaire et à effet, survol/focus/clic, absence de déplacement du plateau, zéro erreur JS. Captures app/work/assigned-preview-*.png inspectées. Règles et partie utilisateur inchangées.

## PV blessés et choix de route en pierre — 27 octobre

Petits jetons affectés : badge PV rouge lorsque hp < maxHp, y compris sur le principal ; valeurs et aperçu inchangés. Écran trajet : carte/parcours sur son parchemin, destinations candidates dans des blocs de pierre distincts avec boutons bronze. Fond vectoriel texturé créé pour le projet (route-stone-block.svg), sans texte peint ; camp conservé. Contrôle route-stones-smoke.cjs isolé en 1140/825/390 px : carte hors des blocs, cadrage des textes/boutons, choix de destination, membre blessé vs intact et zéro erreur JS/HTTP. Captures app/work/route-stones-*.png inspectées ; syntaxe des composants vérifiée. Règles et sauvegardes inchangées.

## Illustrations régionales des stèles — 27 octobre

La caravane unique était peinte dans le fond de pierre. Nouveau fond vide main-objective-stele-empty.png, original conservé, édité avec image_gen ; prompt/provenance : design/art-direction/main-regional-reliefs-2026-10-27.json. Illustration réelle de chaque principal réaffichée en couche séparée, masque doux et filtre SVG pierre/relief conservant les volumes. Sept images différentes chargées selon region.id + objectif.id. main-relief-smoke.cjs : sept régions, fonds chargés et affichés, contrôle mobile, zéro erreur JS/HTTP ; captures app/work/main-relief-*.png inspectées. Règles et sauvegardes inchangées.

Proposition de remplacement du filtre de gravure (27 octobre) : design/art-direction/proposals/pass-sculpted-relief-2026-10-27.png et .json. Bas-relief du défilé réellement sculpté, trois ouvriers dégageant un rocher, volumes simples et même pierre ; fond sans texte et cadre conservé. Édition image_gen inspectée ; proposition seulement, non intégrée au jeu.

Second essai de bas-relief (27 octobre) : design/art-direction/proposals/pass-bold-relief-2026-10-27.png et .json. Deux silhouettes massives, rocher unique, volumes et ombres renforcés, détails fins supprimés ; image_gen inspecté, proposition non intégrée. Première proposition conservée.

Troisième essai de bas-relief, intermédiaire (27 octobre) : design/art-direction/proposals/pass-balanced-relief-2026-10-27.png et .json. Compromis entre anatomie détaillée et silhouettes trop brutes ; quelques grands plis et volumes naturels, scène taillée dans la pierre. image_gen, inspecté ; non intégré, variantes précédentes conservées.

Intégration du bas-relief détaillé pour le défilé (27 octobre), sur demande : app/public/assets/ui/main-stele-pass-detailed.png. Couche filtrée désactivée uniquement pour pass ; textes et jauges conservés. Voir design/art-direction/detailed-pass-integration-2026-10-27.md. Contrôle desktop/mobile isolé réussi, captures inspectées ; autres régions non déclinées pour le moment.

Lisibilité du survol des membres (27 octobre) : panneau opaque commun, nom en en-tête, jeton à gauche et valeurs/PV/effets séparés à droite. Documentation : design/art-direction/assigned-preview-layout-2026-10-27.md. Contrôle isolé trois tailles réussi, captures inspectées, petit jeton et consultation conservés.

Aperçu de la main (27 octobre) : panneau opaque partagé avec les membres affectés, désormais pour membres et pouvoirs ; coût/effet/usage lisibles, ancien tooltip retiré. Survol/focus/Échap vérifiés en trois formats ; glisser-déposer souris et tactile, annulations, pouvoirs et aperçus affectés vérifiés. Voir design/art-direction/assigned-preview-layout-2026-10-27.md.

## Textes d’ambiance dans les aperçus — 27 octobre

Corpus de l’autre agent conservé sans réécriture : catalogue de 109 entrées dans app/src/content/v2/narrative.js. Affichage des textes des 42 cartes (30 membres/recrues, 12 pouvoirs) et des trois domaines d’équipements dans les panneaux de survol main/affectés. Paragraphes italiques séparés des effets par un filet, aucune règle modifiée. Les 64 textes d’objectifs sont conservés dans le catalogue mais pas encore affichés. Résolution par definitionId puis par nom pour les exemplaires/recrues. Vérification des 42 correspondances (identifiant/nom), trois équipements et repli inconnu ; contrôles hand-preview-smoke.cjs et assigned-preview-smoke.cjs réussis en 1140/825/390 px, captures inspectées, zéro erreur JS.
