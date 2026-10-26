# Canaan — Le bronze et le sel

Application active du jeu, indépendante du prototype historique. Version testeurs 0.3.4, règles de voyage journey.8 : cinq étapes, sept régions, choix d'approches et adversité annoncée. Catalogue de 121 illustrations pour les cartes, objectifs et ressources, dont 38 reprises pour mieux différencier leurs compositions. Grand lettrage massif bronze/sel et typographie de lecture avec polices locales ; portrait roux sans voile inclus. Accroche « Forgez votre chemin. » et registre aux rouleaux en haut/bas. Les anciennes sections de fondation ci-dessous sont historiques ; les règles livrées sont dans ../design/diversite-et-adversite.md.

## Lancer

Prérequis : Node.js 22 ou plus récent. Aucune installation de dépendances nécessaire.

Depuis le dossier app :

    node scripts/serve.mjs

Ouvrir http://localhost:5173/?engine=v2. Arrêter avec Ctrl+C. Le port peut être changé avec la variable PORT. Le serveur écoute sur la boucle locale uniquement et sert les modules et ressources du dossier app. Ouvrir index.html directement en file:// ne convient pas aux modules ES.

Avec un gestionnaire npm disponible, npm run dev lance le même serveur.

## Version Windows avec Electron

La version testeurs actuelle est dans `out/resource-parchment-0.3.4/make/zip/win32/x64/Canaan-win32-x64-0.3.4.zip`. Construction séparée en PowerShell : `$env:CANAAN_OUT_DIR='out/resource-parchment-0.3.4'; pnpm desktop:make`. Ce dossier évite de remplacer les anciennes distributions ou un exécutable utilisateur ouvert. Les commandes sans variable utilisent toujours out/.

Pour jouer : extraire entièrement le ZIP 0.3.4, puis ouvrir `Canaan.exe`. Le dossier contient `LISEZ-MOI.txt`, `GUIDE-DE-JEU.txt` et `TESTER-CANAAN.txt` (protocole, questionnaire volontaire et parcours de comparaison). Fonctionne hors ligne, sans Node chez le testeur. La version n'est pas signée ; Windows peut afficher un avertissement. Les archives 0.1.0 à 0.3.3 restent historiques.

Pour construire depuis `app/` avec Node et pnpm :

    pnpm install --frozen-lockfile
    pnpm desktop
    pnpm desktop:make

L'installation télécharge les outils de développement et Electron ; le jeu web conserve son fonctionnement sans dépendances à installer. `pnpm-workspace.yaml` autorise la construction du seul paquet Electron et utilise la disposition hoisted requise par Forge. L'archive embarque seulement `index.html`, `src/`, `public/`, `desktop/` et les métadonnées du paquet ; ni rapports, ni fixtures, ni sauvegardes locales.

Le jeu v2 s'ouvre sur `canaan://game/?engine=v2`, sans port réseau. Sauvegardes et préférences sont stockées dans `%APPDATA%\Canaan`, séparément du navigateur et conservées en remplaçant le dossier de distribution. Les règles et le format de sauvegarde restent identiques.

Dans Electron, le son est activé dès l'ouverture, en respectant la sourdine et les volumes enregistrés. Le navigateur conserve le démarrage par interaction. Vérification ciblée sans clic : `node scripts/desktop-audio-smoke.cjs` avec Playwright disponible ; résultat dans `work/electron/audio-smoke.json`.

Les récompenses des objectifs sont représentées par des sceaux : survoler, focaliser au clavier ou toucher une icône affiche son explication. Les bonus avant une certaine date sont séparés et barrés une fois expirés. À 620 px de largeur ou moins, faire défiler le plateau pour consulter les quatre objectifs ; la main reste accessible en bas. Contrôle visuel/interactions : `node scripts/visual-surface-smoke.cjs` (Playwright, profil de test distinct).

Contrôle de distribution : `node scripts/desktop-smoke.cjs [chemin-vers-Canaan.exe]`, avec Playwright disponible comme outil de développement (`NODE_PATH` possible). Il crée un profil distinct dans `work/electron/`, teste lancement, ressources, reprise après fermeture et export d'un bilan réel ; captures et résultat y sont conservés. Il ne faut pas distribuer ce profil.

## Vérifier le jeu

    node scripts/check.mjs
    node --test
    node scripts/simulate.mjs 100

Ces commandes sont autonomes et fonctionnent sans navigateur, sans console de jeu et sans dépendances du prototype. La simulation est une politique tactique concentrée ; elle ne mesure pas la difficulté pour un débutant.

## Organisation

- src/content/ : définitions des cartes, objectifs et étapes ; aucune interface.
- src/domain/ : état de partie, commandes, pioche, pouvoirs, objectifs, tours, niveaux, RNG et contrats JSDoc.
- src/application/ : store observable, isolation des états exposés et orchestration des commandes.
- src/ui/components/ : composants du menu, trajet, plateau, main, cartes, objectifs, réserves, réglages et fenêtres.
- src/ui/styles/ : tokens, fondations, menu, layout, cartes, objectifs, dialogues et responsive.
- src/infrastructure/ : références d’assets, audio et préférences locales.
- public/assets/ : ressources distribuées avec l’application, sans lien vers prototype/.
- tests/ : règles, invariants et frontières entre les couches.
- scripts/ : serveur local, contrôle de syntaxe et simulation.

Voir ARCHITECTURE.md pour le flux de données et les conventions.

## Jouer

Sélectionner un minion, puis l’affecter à un objectif avec le bouton correspondant ou les touches 1 à 5. Le glisser-déposer est également disponible. Entrée/Espace sélectionnent une carte ; les flèches déplacent le focus dans la main. Les pouvoirs se jouent au clic. Échap annule une sélection.

Terminer le tour résout les secondaires prêts, ouvre leurs récompenses, vérifie le principal puis applique la pression. Les renforcements sont épuisés après usage. Les bonus persistent pendant le niveau puis disparaissent au suivant. La victoire suit trois étapes. Les réglages permettent de couper le son et de régler séparément musique de menu et effets ; ils sont conservés localement.

## Validation de cette fondation

33 tests automatiques passent (règles, trace, séquenceur et architecture). 200 simulations sur graines fixes atteignent la victoire, avec conservation des 17 cartes. Un parcours réel du navigateur a traversé les trois étapes jusqu’à la victoire, puis le redémarrage. La prévisualisation d’affectation, l’épuisement d’un pouvoir, la consultation des réserves et les réglages audio ont été exercés. La défaite est vérifiée par le moteur, pas encore par une partie navigateur complète dédiée.

Les dimensions bureau et mobile sont contrôlées dans le navigateur. Le confort tactile du glisser-déposer reste à tester sur appareil ; la sélection suivie d’une affectation fournit une alternative.

## Limites actuelles

Six portraits sont partagés par les douze minions. Les objectifs utilisent des cadrages du même paysage ; les lieux propres aux étapes suivantes et les illustrations de pouvoirs restent à produire. La musique de menu validée est conservée. Une musique de partie originale de 64 secondes et 26 effets courts sont intégrés, avec fondus, pause en arrière-plan, volumes séparés et préécoute. Les sons sont synthétisés avec des timbres inspirés de matières ; ils ne sont pas des enregistrements acoustiques. La qualité artistique et le confort du mixage restent à juger à l’écoute. Les trois étapes partagent encore la même musique.

La règle de défaite reste celle approuvée. Les situations bloquées avec des minions vivants dispersés n’ont pas reçu de nouveau mécanisme de sortie. Aucun rappel gratuit ou abandon automatique n’a été ajouté. Pas de sauvegarde de run : recharger la page ouvre le menu et perd la partie.

Cette version est une base de développement jouable, pas une déclaration de MVP terminé. Les règles de référence sont celles du projet parent, gameplay.md section 13 et décisions ultérieures validées.

## Résolution visuelle progressive

Les actions sont présentées étape par étape : source, cible, changement de valeur et déplacement éventuel. Les blessures montrent les PV avant/après ; un minion reste à 0 PV avant de rejoindre les épuisés. Renforts, pression, récompenses, pioche et transitions suivent la même séquence.

Récompenses et passage de niveau sont intégrés au plateau. Les fins de partie ont un écran dédié. Les fenêtres ouvertes volontairement (règles, réglages, inspection et confirmation de redémarrage) restent modales.

Pendant la lecture, les actions de jeu sont bloquées. Vitesse ×1/×2 et Terminer les animations sont disponibles : le passage rapide ne choisit jamais une récompense et ne produit pas de rafale de sons. La réduction des mouvements suit le réglage système. Le retour au menu annule la présentation et conserve l’état calculé ; aucune ancienne animation ne touche une nouvelle partie.

Validation : blessures 2 → 1 puis 1 → 0 → Épuisées observées ; renfort par objectif, blessure puis pression séparés ; parcours complet des trois étapes avec décisions intégrées et passage rapide ; redémarrage pendant une résolution ; bandeau sans débordement horizontal à 390 px. La défaite reste couverte par le moteur.


## Région v2 jouable

La route /?engine=v2 ouvre la première région de refonte : huit rencontres finies, vivres, commandement, famine, préparatifs, talents, deux bannières et récompenses ciblées. La racine garde la version précédente. Il s’agit d’une région d’essai sur la graine 42, pas du voyage complet ; équilibrage et tests humains restent nécessaires. Vérification : 70 tests passent. Rapport : ../plans/region_v2_livraison.md.

## Expédition v2

Ouvrir /?engine=v2. Choisir caravane et difficulté avant le départ ; laisser la graine vide pour un tirage neuf ou saisir un entier entre 0 et 4294967295 pour reproduire le départ. Les paramètres affichent le mode et la graine du voyage en cours. Le bilan permet le rejeu et l’export local des commandes. Les offres de recrutement et de pouvoirs montrent les cartes et peuvent être refusées.
