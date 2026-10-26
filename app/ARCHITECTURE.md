# Architecture de Canaan

## Décisions

Modules ES natifs et JavaScript documenté en JSDoc ; composants DOM explicites ; Node pour les tests et le serveur local. Cette base ne demande ni bundler ni framework, et aucune dépendance d’exécution externe. Ajouter un outil doit répondre à un besoin concret. Les commandes npm sont des raccourcis optionnels des commandes Node.

Le dossier prototype/ reste une expérience historique séparée. L’application ne l’importe pas, n’en lit pas les ressources et ne dépend pas de ses variables globales. Les ressources retenues sont copiées dans public/assets/.

## Dépendances

Enveloppe Windows optionnelle : `desktop/main.cjs` ouvre le voyage v2 via le protocole standard sécurisé `canaan://game/`, sans serveur HTTP. Le gestionnaire ne sert que index.html, src/ et public/. Node est désactivé dans le rendu, isolation et sandbox activées ; fenêtres externes et permissions refusées. Aucun preload ni accès Node n'est ajouté au jeu. L'origine stable conserve localStorage dans le profil Electron Canaan, séparé du navigateur. Le profil de tests est explicitement substitué avec CANAAN_TEST_USER_DATA. Forge et Electron sont des dépendances de développement ; le paquet Windows embarque le runtime Electron. La version web reste autonome. Forge filtre les fichiers distribués et ajoute le mode d'emploi à côté de l'exécutable ; les résultats restent dans out/ ignoré par Git.

    content ← domain ← application ← ui
                      ↑              ↓
               tests et simulations  infrastructure

Le moteur lit les définitions de contenu et produit des états et événements. Le store est l’unique propriétaire de l’état courant. L’interface utilise ses snapshots et des fonctions de lecture du domaine ; elle ne modifie jamais la partie. L’infrastructure dépend des API navigateur pour les effets sonores et les préférences, pas le domaine.

Les tests d’architecture empêchent l’import de UI/application/infrastructure dans domain/content et l’utilisation du prototype depuis src/.

## Contrat d’une commande

createRun(seed) construit une partie. dispatch(previous, command) retourne { state, events, error }. L’état fourni n’est jamais modifié ; une commande invalide conserve l’état original et ne produit aucun événement. Le store fournit des copies aux lecteurs et abonnés, y compris pour les événements.

Commandes : ASSIGN, PLAY_POWER, END_TURN, CHOOSE_REWARD, CONTINUE. Le redémarrage recrée une partie dans le store. Les erreurs de validation sont affichées en retour accessible par l’interface.

La phase appartient au moteur : playing, rewards, between-levels, won, lost. Le moteur ne dépend pas de la fermeture d’une fenêtre pour terminer un tour : une commande valide fait avancer la phase. Les décisions sont affichées dans un bandeau intégré. Pendant la présentation, inert et la garde du contrôleur bloquent les actions. Les dialogues natifs sont réservés aux fenêtres ouvertes volontairement.

Les identifiants de cartes restent stables. Chaque carte est dans exactement une zone. Les cartes affectées sont des instances conservant leurs blessures et bonus. La graine aléatoire fait partie de l’état et évolue par commande : tests et simulations sont reproductibles.

## Responsabilités

- run.js : construction de partie.
- commands.js : validation de phase et frontière immuable des actions.
- deck.js / powers.js : cycle des cartes et pouvoirs.
- objectives.js : calculs de progression et pression.
- turn.js : résolution des secondaires, file de récompenses, principal, pression, défaite et renouvellement de main.
- levels.js : récupération, remise à zéro des bonus, nouvelle étape et victoire.
- ui/App.js : connexion entre store, composants, audio et navigation ; pas de règles de résolution.
- composants : création et événements de leur propre DOM ; pas d’état global.
- AudioManager : durée de vie unique, musique du menu, queue bornée d’effets, gain général et préférences. Le rendu d’une carte ne démarre jamais de son.

## Conventions

Règle nouvelle : modifier le domaine, ajouter un scénario de règle puis adapter l’interface. Une variation de seuil appartient au contenu. Une illustration appartient au manifeste des assets. Les valeurs affichées sont du texte HTML et jamais inscrites dans les bitmaps. Les couleurs de domaine sont doublées par des symboles et des libellés.

Le style est réparti par responsabilité dans ui/styles/. Les scripts et sources sont formatés selon Prettier 3 avec ses valeurs par défaut. Aucun paquet de formatage n’est nécessaire à l’exécution.

Les évolutions de gameplay qui contredisent gameplay.md ou les décisions du porteur du projet nécessitent sa validation. Les captures conceptuelles ne définissent pas les capacités des cartes.

## Vérification avant un jalon

Contrôle de syntaxe, tests Node, simulations ciblées si la logique change, puis parcours visuel dans le navigateur si l’interface ou les assets changent. Vérifier les fichiers de ressources et le lancement depuis un clone propre. Ne pas confondre tests de moteur et tests utilisateurs, ni déclarer un parcours de défaite navigateur couvert par un test unitaire.

## Trace et lecture progressive

Chaque événement retourné par une commande possède un snapshot détaché après sa conséquence atomique. Le journal ne contient jamais de snapshots : pas de récursion ni d’historique de traces non borné. Le moteur calcule immédiatement le résultat final, indépendamment des durées d’animation.

ResolutionDirector lit la trace dans l’ordre. Le contrôleur maintient un état affiché distinct et bloque les commandes pendant la lecture. EffectsView présente chaque conséquence et choisit le moment de commit visuel ; le son suit ce commit. La fin de lecture synchronise exactement l’état affiché avec celui du moteur. Aucun tirage aléatoire ni commande de jeu n’est effectué pendant l’animation.

Les cartes et objectifs retirés restent présents jusqu’à leur étape. Les déplacements utilisent des copies visuelles temporaires ; valeurs, jauges, piles et journal évoluent avec les vrais snapshots. Les contrôles du bandeau restent stables entre les frames.

Une génération et un AbortController protègent les nouvelles parties des callbacks anciens. L’annulation libère les délais, arrête les effets sonores et nettoie les copies visuelles. Le passage rapide finit la trace mais s’arrête sur les décisions ; les sons des étapes sautées sont supprimés.


## Fondation du moteur v2

Le nouveau moteur est isolé dans src/domain/v2/, assemblé par createEngine et documenté dans son README.md. Les catalogues sont dans src/content/v2/. Les commandes, conditions, effets spécialisés, durées et déclenchements ont leurs registres explicites ; les décisions et la file sont sérialisables. La famine ne passe pas par les blessures et ne révèle ses pertes qu’à la résolution.

L’interface et le store actuels utilisent encore le moteur précédent. Cette fondation n’est pas la région complète du jalon L4. Transition régionale, détecteur de blocage extensible et présentation v2 restent à intégrer. Démonstration sans navigateur : node scripts/demo-v2.mjs.

## Sauvegarde locale v2 (24 octobre 2026)

La session conserve les options de départ et les commandes acceptées. exportSave/restore utilisent un format versionné et le rulesetId. La reprise reconstruit entièrement l’état via le moteur ; une erreur conserve l’ancienne session. Les instantanés de présentation ne sont pas sauvegardés.

RegionSaveStore isole localStorage, avec limites de taille et erreurs non bloquantes. L’interface sauvegarde après chaque commande acceptée, avant les animations, et au démarrage. Le menu reprend la caravane et le tour ; une décision en attente est rouverte. Une fin de région/défaite est enregistrée comme terminale et ne propose pas Continuer. Une nouvelle expédition ne remplace la sauvegarde qu’après confirmation.

Un seul emplacement par origine de navigateur. Les anciennes versions incompatibles sont signalées et conservées jusqu’au remplacement explicite. Incrémenter le rulesetId lors d’une modification incompatible des règles ou du contenu. Les transitions régionales futures devront être des commandes rejouables avant d’être sauvegardables.

## Voyage et transitions v2

Le runtime v2 utilise JourneySession, qui réemploie RegionSession avec une fabrique de moteur dédiée (createRegionEngine({journey:true})). Le moteur de région seul reste disponible pour les tests et comparaisons. La session ne dépend toujours ni du DOM ni du stockage.

content/v2/journey.js contient les définitions immuables du graphe et des quatre identités régionales. domain/v2/region/journey.js ajoute des commandes à phases explicites et un déclencheur de fin de région. Le noyau engine.js n’a pas de branche spéciale pour le voyage. Les étapes futures peuvent enrichir ces données et extensions.

La sauvegarde du voyage a sa propre clé et son ruleset ; même protocole de rejeu des actions, y compris soins et choix de trajet. Les animations ne décident pas des transitions. La famine se réinitialise à CHOOSE_ROUTE et les cartes brûlées ne participent jamais au rassemblement du paquet.

Les nouvelles vues CampScreen et RouteScreen restent séparées du plateau, sans redimensionner le plateau pour afficher une carte du voyage. Les commandes sont persistées avant présentation comme les actions tactiques.

## Création de membres par recrutement

Le catalogue régional est séparé dans content/v2/recruits.js. recruit-offer construit deux aperçus de cartes dans une décision facultative, sans créer de carte possédée. recruit matérialise le choix validé avec une instance indépendante, un identifiant issu du compteur de partie et cardCount +1, puis émet recruited. CardChoices affiche les aperçus avec le même composant que les membres possédés. Les invariants et simulateurs utilisent cardCount plutôt que la constante initiale 17. Les brûlures ne diminuent pas cardCount : la zone burned fait partie de la conservation.

## Paramètres de voyage et bilan

Habillage matériel du voyage : `styles/bronze-and-parchment.css` est chargé après v2.css et scope les objectifs/plateau sous .v2-shell. `TokenFace.js` partage le contenu HTML des jetons entre main et offres, sans changer leurs événements. `RewardIcons.js` projette les effets rewards réels en icônes, quantités et descriptions ; pas d'analyse du texte rewardLabel. Les infobulles utilisent le top layer des popovers et restent hors du flux. Les deux nouvelles textures sont sous public/assets/ui/. Exception de mise en page validée : plateau défilant à largeur <=620 px, main et ressources fixes ; aucun découpage des objectifs en pages. Les autres fenêtres gardent une surface fixe.

content/v2/difficulties.js est la source commune du jeu et des simulations. JourneySession compose RegionSession et sélectionne sa fabrique moteur depuis options.difficulty ; restart/restore construisent une session candidate avant remplacement, pour rester atomiques. Les options exportées incluent difficulté et graine ; le moteur et les snapshots restent indépendants de l’interface. runSeed.js gère la frontière de génération aléatoire, runOutcome.js extrait les données de fin sans muter la partie. EndScreen et CaravanSelection portent la présentation, avec pagination pour les objectifs sur petite largeur.

Le catalogue support-powers.js fournit les nouveaux pouvoirs. support-offer crée des aperçus, gain-support matérialise une carte possédée, heal-objective/shield-objective composent les effets élémentaires existants. Le talent Intendant passe par le registre de réactions limitées par région. Aucun soin, bouclier ou création n’est effectué par le DOM.

## Déplacement des jetons de la main

`ui/v2/TokenDrag.js` gère le geste Pointer Events, la copie visuelle flottante, le masquage de la source et les annulations. `RegionHand` fournit les cibles via les mêmes prédicats que les clics et transmet les dépôts à V2App. Aucune mutation du domaine pendant le déplacement : seule la fin d'un dépôt valide déclenche une commande. Les clics/clavier restent disponibles ; le balayage horizontal tactile parcourt la main. Les objets DOM et écouteurs temporaires sont libérés à la fin ou à l'annulation du geste.

## Diversité et adversité — journey.8

content/v2/expedition-diversity.js transforme les sept régions scénarisées sans toucher au graphe ni aux difficultés. domain/v2/region/diversity.js fournit approches, coûts de réussite, pouvoirs tactiques, offres et pression ponctuelle ; activé pour le voyage, pas pour la région pilote historique. Une affectation à méthode suspend d'abord la commande dans un choix sérialisable ; le membre ne quitte la main qu'à la validation. Les blessures de raccourci précèdent les gains ; les échéances passent après les réussites et sont entièrement annulées par une sortie régionale. Les nouveaux lieux sont protégés pendant leur tour d'apparition.

Les bonus totaux de Marche forcée résident sur l'objectif avec leur tour d'expiration, distincts des bonus de membres et de l'influence générale. Les talents ont des limites régionales explicites ; le rabais de Chanteuse est commun et ne concerne que les pouvoirs ciblés. Une carte échangée reste conservée dans burned avec statut retired : les invariants incluent cette zone et cardCount reste dynamique. Le détecteur de blocage conserve sa preuve étroite et renvoie l'incertitude face aux nouveaux pouvoirs qu'il ne sait pas analyser.

TacticalChoices rend les approches et choix de lieu/domaine, CardChoices les cartes réelles et soutiens ; les métadonnées sont produites par le moteur. pressure.js présente les échéances et les informations obtenues sans calculer de pertes de famine. Les anciennes sauvegardes sont refusées par leur ruleset ; RegionSaveStore archive leur texte avant remplacement, et laisse l'emplacement intact si l'archive échoue. Le profil de simulation passe en version 3 ; les résultats et références historiques ne sont pas réécrits pour les rendre compatibles.
