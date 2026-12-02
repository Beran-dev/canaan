## Prévision Eshara — 31 octobre 2026

`campaign.8-foresight-dev` : `heroForesight` suit les identifiants de région et les confrontations accomplies, sans indexer le parcours complet dans les seuls trois chapitres initiaux. Réserve locale prioritaire ; à défaut deux lieux du prochain chapitre fixe, ou de chaque confrontation encore accessible (région courante exclue). La dernière confrontation prévoit Méren. Les renseignements portent leur destination et sont effacés à chaque entrée régionale. Événement dédié `hero-sites-revealed`, fin sans prochain chapitre explicitée ; ancien événement de réserve inchangé. Sauvegardes précédentes conservées sans migration. Les versions décrites ci-dessous sont historiques.

## Illustrations de campagne — 31 octobre 2026

`infrastructure/campaign-illustrations.js` complète les manifestes ordinaires/héroïques : 72 clés d’objectifs et trois variantes d’officiers. `illustrations.js` reste le point d’entrée commun plateau/survol/fiche. Les variantes contrôlent région, identifiant d’objectif et titre exact produit par `campaignAntagonistTitle` ; leur test couvre les faits de mort/neutralisation. Trois alias conservent l’identité visuelle d’Aram/Sévra. Aucun champ d’état ni changement de règles. Préparation et provenance : `scripts/prepare-campaign-illustrations.cjs`, `design/art-direction/campagne-illustrations-livraison-2026-10-31.json` à la racine. Sharp est un outil de préparation, pas une dépendance du jeu.

## Retour : coordination et escalade — 31 octobre 2026

Règles campaign.7-escalation-dev : minimums de domaine combinés à l’influence sur les quatre derniers principaux. Croissance à partir du tour 4 dans les terres, accélération au tour 6 en finale, plafonds respectifs +6/+10. main-condition.js cible l’influence dans un arbre all ; mainGrowthStep partage le calendrier entre effets et présentation. Aides et difficulté modifient seulement l’influence. Voyage inchangé ; anciennes sauvegardes conservées sans migration. Contrat à la racine : design/campagne-escalade-contrat-v1.md. Les sections suivantes sont historiques.

## Campagne complète — 31 octobre 2026

Douze chapitres jusqu’à la libération, règles campaign.6-finale-dev. finale.js fournit deux chapitres et les aides dérivées des faits ; CAMPAIGN_RETURN_PATH ordonne Méren/Rémat/terres/ville. Le domaine annonce les aides (journal et fiche), adapte les commandements et termine après le principal final. Checkpoints/sauvegarde versionnée préservés. Contrat : design/campagne-finale-contrat-v1.md ; preuves : plans/campagne-finale-resultats-2026-10-31.md (à la racine du dépôt). Les sections antérieures ci-dessous sont historiques.

## Tazir — campaign.3-tazir-dev

## Campagne — dix chapitres, 31 octobre 2026

Règles campaign.5-return-dev : trois chapitres initiaux, cinq confrontations dans l’ordre libre, puis Méren et Rémat. Contenu supplémentaire dans content/v2/confrontations.js et return-chapters.js ; transitions, acquis et décisions restent dans le domaine. Halte avant chaque entrée, checkpoint après entrée effective, sauvegardes incompatibles conservées sans migration. Terres de Canaan et finale à venir. Référence : design/campagne-retour-contrat-v1.md (à la racine du dépôt). Les livraisons antérieures ci-dessous sont historiques.


`CAMPAIGN_CHAPTERS` contient Canaan/Sarel/Tazir ; les haltes et les compteurs de V2App/CampaignScreens lisent le catalogue au lieu de figer deux étapes ou une destination. Le système existant de transition prend le checkpoint après la nouvelle pioche et conserve la caravane. `campaign-tazir-choice` suspend la sortie après XP/promotions et avant libération des groupes pour garantir l’éligibilité des soins ; une seule option de gain est automatique. Les cinq `CAMPAIGN_CONFRONTATIONS` sont des données d’aperçu, sans commande de départ, gain ou accomplissement. Nouvelle version de règles pour ne pas transformer silencieusement une ancienne fin à Sarel en halte. Voyage rapide et portraits inchangés. [Contrat](../design/campagne-tazir-contrat-v1.md), [preuves](../plans/tazir-resultats-2026-10-30.md).

## Héros intégrés — campaign.2-heroes-dev, 30 octobre 2026

Portraits dédiés : `infrastructure/hero-illustrations.js` est distinct du manifeste généré des cartes ordinaires. Le résolveur visuel commun privilégie `hero-{heroId}` pour un héros connu, sans modifier les identités de domaine ou le rejeu. `HeroChoices` fournit cette identité pour les aperçus avant création de partie. Assets `hero-*-v1.webp` et originaux de génération séparés ; membres ordinaires et fichiers validés conservés. [Provenance et contrôles](../design/art-direction/heroes-portraits-2026-10-30.md).

`content/v2/heroes.js` associe les cinq talents aux instances existantes. `domain/v2/heroes.js` porte commandes, décisions, portée de groupe, usages et renseignements ; `campaign.js` conserve l’attribution XP et intercepte les PV réellement nuls après protections pour interrompre immédiatement la file. Maïra remplace son interception ordinaire pour garder le sacrifice facultatif. Hador protège le premier compagnon par marquage de l’effet d’entrée avant son exécution ; son coût volontaire précède le renfort. Les champs héros font partie du checkpoint et du rejeu. Tirsa marque ses bénéficiaires avant défausse et réserve le retour via pendingRecoveries, après la main normale. Le surplus d’XP argent est conservé après promotion. Les données de campagne marquent trois ouvrages pour les charges locales d’Élem ; aucune portée globale ajoutée.

`HeroChoices` porte l’écran dédié après la sélection de bannière ; l’état UI `hero-selection` conserve les paramètres et le retour sans démarrer ni sauvegarder une partie. Les portraits existants reçoivent un cadre bronze en CSS, sans nouvel asset. Galerie horizontale sur mobile et sélection flèches/Home/End, puis panneau du talent choisi. V2App envoie HERO_ACTIVE avec cible validée par le moteur. Le ciblage UI annulé n’envoie rien, les choix de résolution restent sérialisés. `options.heroId` explicite, règles nouvelles et refus atomique des campaign.1-dev sans migration. Voyage inchangé. [Contrat](../design/campagne-heros-contrat-v1.md), [preuves](../plans/heros-resultats-2026-10-30.md). La section suivante décrit la tranche initiale sans héros.

## Campagne expérimentale — campaign.1-dev, 30 octobre 2026

`CampaignSession` possède l’état et le journal, restaure dans une candidate par commandes validées et conserve les options/graine/difficulté. `createCampaignEngine` compose le moteur natif avec le contenu séparé `content/v2/campaign.js` et les effets/commandes de `domain/v2/campaign.js`. `extensions.effectOverrides` remplace explicitement des handlers intégrés connus, par code de confiance seulement ; les registres ordinaires continuent de refuser les doublons. JourneySession et journey.11 n’activent aucune surcharge de campagne.

État `campaign` : chapitres/path/accomplissements/confrontations, héros différés, faits, XP/rareté/objets individuels, bénédictions, halte/cohorte, checkpoint et tentatives. Le checkpoint est un état interne sans checkpoint imbriqué, reconstruit depuis le journal ; aucun état sauvegardé externe n’est injecté. Le wrapper prend le checkpoint après pioche au début du chapitre, et son rejeu inclut RETRY_CHAPTER. `CampaignSaveStore` reprend la conservation des incompatibles sous une clé séparée. `CampaignScreens` et V2App partagent plateau/main/choix/détails, sans mutation du domaine. Quatre secondaires et un antagoniste dans l’emplacement majeur voisin du principal ; camp et fin de tranche ont leurs écrans dédiés.

[Contrat et limites](../design/campagne-contrat-v1.md), [preuves](../plans/campagne-tranche-resultats-2026-10-30.md). Héros reportés explicitement, pas d’échec héroïque ni Ironman dans cette version. Les sous-sections suivantes sur la campagne antérieure sont historiques.

## Personnalités régionales — journey.11, 30 octobre 2026

content/v2/regional-personalities.js applique trois familles après refactorObjectives : réserve de Sarel, approche soins du puits de Tazir, offre Science +2 de Méren. Effets existants heal-offer et equip-offer, aucune nouvelle primitive ni mutation UI. REGION_PERSONALITIES alimente annonces de route et fiches principales ; seuls avantages établis par les règles sont décrits. totalValue reste la somme des trois domainValue : les équipements participent à l’influence, les restrictions propres aux talents/Marche forcée restent inchangées. Version journey.11 : fixtures journey.10 conservées, refus atomique sans migration. Politique de simulation regional.1 séparée du contenu ; 36 rejeux sur production et 203 tests. [Résultats](../plans/personnalite-regions-resultats-2026-10-30.md). Les sections suivantes décrivent les lots antérieurs.

## Rééquilibrage courant — journey.10, 29 octobre 2026

Le seul changement des règles du joueur par rapport à journey.9 est la cible du gel périodique de Rémat : robuste au lieu de fragile, même période de deux tours, même dégât et mêmes protections. La donnée highlands.main.dangers.wave.target est projetée par les lecteurs existants ; le danger local de son exceptionnel reste fragile. Les nouvelles sauvegardes utilisent journey.10 ; anciennes sauvegardes et fixtures journey.9 conservées et refusées sans migration.

Les expériences sont isolées sous app/work/objectives-rebalance-2026-10-29/ : six copies de sources journey.9, variantes à identifiants explicites, commandes publiques, préfixes et états hachés. Aucun paramètre expérimental ajouté au moteur de production. scripts/lib/rebalance-profiles.mjs versionne la prévision de vivres et de croissance en objectives.4 ; les anciennes politiques restent conservées. Les scripts rebalance-*.mjs couvrent politique, familles, audit, vérification de production et UI. Les anciens outils journey.9 sont gardés mais refusent d’écraser leurs preuves sous les règles courantes.

[Résultats et limites](../plans/reequilibrage-objectifs-resultats-2026-10-29.md). Les sections journey.9 ci-dessous décrivent la refonte avant ce changement ciblé.

## Refonte des objectifs — sources journey.9, 29 octobre 2026

content/v2/objectives-refactor.js transforme entièrement les sept régions après leur construction historique : principaux sans prérequis préparatoire, données d’entrée/vagues/croissance, 57 ordinaires retraités et sept exceptionnels. L’ordre initial des quatre secondaires et la réserve sont des données ; aucune cinquième place ni boucle. Les anciennes alarmes, renforts et échéances ne subsistent pas dans le contenu actif. Le moteur pilote de région seule conserve son contrat antérieur.

region/objective-dangers.js fournit les effets d’entrée déclenchés après assigned, les vagues à cible recalculée, la croissance et les réductions ponctuelles. boardOnly est propagé jusqu’à apply-damage et revérifie la présence après interception. Tazir conserve nextWave sur le principal. Les équipements distincts enregistrent leurs porteurs sur l’objectif jusqu’à la fin des offres ; les soins de groupe transportent eligibleCardIds même après retour en défausse. Les détails de source sont émis dans le journal.

JourneySession refuse journey.8 sans migration ; RegionSaveStore conserve le texte incompatible avant remplacement explicite. Les nouvelles fixtures journey.9 complètent les anciennes. ObjectivePreview, RegionBoard, pression, détails et aide lisent les mêmes données. Les résumés compacts restent dans la surface réservée ; infobulles et décisions restent hors flux.

Simulations : scripts/objectives-simulations.mjs et lib/objectives-profiles{,-v1}.mjs ; diagnostics, relecture finale et rapport ont leurs scripts dédiés. Voir [résultats](../plans/refonte-objectifs-resultats-2026-10-29.md). Les sections journey.8 ci-dessous décrivent l’architecture historique, leurs échéances sont remplacées pour le voyage courant.

# Architecture de Canaan

## Fiches narratives — client 0.4.0

ui/v2/DetailSheets.js compose les fiches des cartes, pouvoirs, équipements portés et objectifs. ObjectivePreview exporte une lecture commune des conditions/gains/dangers pour éviter de faire diverger détail et survol. V2App ouvre ces fiches depuis le plateau ou le bilan sans commande moteur. La zone de lecture seule défile ; en-tête et fermeture restent fixes. Contrôles web et Electron réutilisent scripts/detail-sheets-checks.cjs sur des profils isolés. Le client 0.4.0 conserve journey.8 et le protocole de rejeu existant.

## Noms et géographie de présentation — 28 octobre 2026

content/v2/names.js et named-content.js associent les identifiants stables aux noms affichés et fonctions. Les définitions, commandes, décisions et sauvegardes du moteur gardent leurs libellés historiques ; la traduction des titres/labels ne modifie pas ces objets. Les replis pour les offres, instances recrutées et anciens/nouveaux noms sont communs aux textes et illustrations. JourneyMap utilise geography.js pour la géométrie, mais tire ses liaisons du graphe de journey.js ; la carte ne crée aucun accès de jeu. EndScreen transforme les noms du rapport exporté, sans toucher à la sauvegarde jointe. Tests dédiés : tests/v2/names.test.js ; contrôle UI : scripts/names-geography-smoke.cjs.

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

## Affectations simultanées — 31 octobre 2026

`AssignmentMotion` présente les vols cosmétiques des seules commandes ASSIGN ne produisant que assigned, en phase playing sans décision. V2App sauvegarde et rend l’état final immédiatement ; aucun état intermédiaire n’est rejoué par ces vols. Les jobs indépendants masquent les jetons arrivés et resynchronisent le masquage après chaque rendu du plateau. Les commandes à conséquences passent au directeur séquentiel après terminaison des vols ; cancel et masquage du document nettoient également les jobs. La source capturée conserve le point de dépôt, y compris pour le repli séquentiel. Règles et protocole de sauvegarde inchangés.

## Flèches causales — 31 octobre 2026

`ui/v2/EffectArrow.js` fournit géométrie, overlay SVG temporaire et résolution des liens depuis les événements existants. TokenPlacement distingue clic/dépôt via métadonnées transitoires ; RegionEffects affiche les liens d’effets identifiables sans mutation moteur. Les cleanups sont ceux des vols simultanés ou du directeur ; aucune attente ajoutée pour les attaques. Pouvoir ciblé : présentation de lancement de 240 ms nominaux. Les liens ne prévisualisent pas les victimes ni les choix non validés.

## Prévision et plan de présentation — 31 octobre 2026

`TargetPreview` utilise `engine.dispatch` sur l’état fourni (contrat moteur immuable), jamais `session.send` : ni journal ni sauvegarde ni graine active modifiés. Prévision immédiate d’affectation et de coût ciblé, sans prédire les dangers de fin de tour ; choix encore suspendus explicités. Panneau popover manuel hors flux, description ARIA restaurée à la fermeture, une flèche prospective au maximum. Les aperçus de fiches s’effacent pendant la sélection pour éviter la superposition.

`presentationPlan` regroupe seulement les événements adjacents de même type parmi XP/draw/discard/recall, en événements UI visual-batch conservant les événements sources et leur dernier snapshot. Aucun regroupement au-delà d’une décision, d’un mélange ou d’une conséquence ; journal moteur et sauvegarde inchangés. `BatchEffects` présente ces groupes (trois fantômes maximum), le directeur reste séquentiel entre groupes. `RegionEffects` distingue les tonalités, marque les victimes, montre l’épuisement et neutralisation, et ponctue les tours. V2App maintient le dernier DOM du plateau pendant la sortie campagne camp/campaign-complete afin de laisser la clôture finir, puis rend la halte ou le bilan. Perte héroïque : plateau bloqué pendant la présentation, bilan à la fin.
