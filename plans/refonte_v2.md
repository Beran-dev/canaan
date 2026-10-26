# Canaan — Plan de développement de la refonte v2

Date : 24 octobre 2026. Statut : cadrage fonctionnel de première tranche clos ; voir cadrage_v2.md. Fondations, région pilote et premier voyage à deux branches livrés ; camp, choix de trajet et sauvegarde locale disponibles. Voir region_v2_livraison.md pour les vérifications et limites actuelles. Les cases ci-dessous restent la liste de critères du plan initial.
Référence : design/regles-v2.md. Cible initiale : expédition solo de 20–30 minutes. Campagne et multijoueur sont des jalons ultérieurs distincts.

## 1. Ligne de conduite

Développer dans app/. Conserver prototype/ comme archive indépendante. Garder le moteur sans DOM ni audio, les commandes immuables, les graines reproductibles et les événements successifs. Pas de changement de framework nécessaire pour la refonte.

Chaque lot se termine par une version jouable et vérifiable. Les tests techniques garantissent la cohérence ; seuls les tests humains permettent de juger la ludicité et la durée. Ne pas utiliser le taux de victoire du bot comme preuve de plaisir ou d’équilibrage.

Le premier objectif de livraison n’est pas la campagne complète : c’est une région assez riche pour prouver l’intérêt des nouvelles décisions.

## 2. Dépendances et ordre

L0 Référence et décisions → L1 Fondations moteur → L2 Ressources et survie → L3 Objectifs et récompenses → L4 Région jouable.
Après validation de L4 : L5 Trajet et voyage complet → L6 Version testeurs et déblocages.
Après validation du solo : L7 Campagne. Le prototype de concurrence L8 peut explorer ses règles avec le moteur stabilisé ; sa version réseau de production vient après validation du format.

Aucune date ferme n’est assignée : l’équilibrage et les retours de joueurs sont des dépendances réelles. Estimer le calendrier après L0 et la mesure d’un premier lot terminé. Une tranche non convaincante est corrigée avant la suivante, même si ses tests passent.

## 3. L0 — Cadrage exécutable et état de référence

Livrable : règles opérationnelles de la première tranche, catalogue réduit et état actuel récupérable.

- [x] État Git relevé ; archive locale récupérable créée et vérifiée, fichiers non suivis inclus, sans reset ni commit global.
- [x] Référence technique : 49 modules contrôlés, 40 tests passent ; aucune mutation de gameplay pour le cadrage. Les simulations de référence existantes restent conservées.
- [ ] Mettre ARCHITECTURE.md et les textes d’aide en cohérence avec les décisions déjà implémentées.
- [x] Distinguer règles validées, réglages et décisions reportées : voir cadrage_v2.md.
- [x] Écrire le contrat fonctionnel de tour, récompenses, pertes et décisions : voir cadrage_v2.md. Les contrats techniques sont détaillés en L1.
- [x] Définir les huit rencontres et le principal de la région d’essai : voir cadrage_v2.md.

Décisions à soumettre avant les lots dépendants :

| Sujet | Point à décider | Dépendance |
|---|---|---|
| Famine — clos | Aucun avertissement ; ordre automatique de réserves ; équipement perdu ; suite remise à zéro uniquement au changement de région | L2 |
| Économie | Deux commandements ; budget/plafond de vivres ; consommation ; bonus de transition | L2 |
| Affectations — clos ; soins ajustables | Aucun repli ; récupération uniquement par les règles prévues ; valeurs de soin proposées dans le cadrage | L2/L3 |
| Résolution | Ordre choisi des succès ; récompenses ciblées ; effets reportés au prochain tour | L1/L3 |
| Principaux | Préparatifs exacts et alternatives ; rattachement de la finale au dernier passage | L3/L5 |
| Modes persistants | Pertes de personnages nommés et bonus numériques du camp | L7 |
| Concurrence | Contrats simultanés, compensation, égalités, fin et score | L8 |

Ne pas bloquer les fondations indépendantes en attendant ces décisions. Ne pas présenter les valeurs proposées comme déjà validées.

Sortie : dix scénarios de règles écrits couvrant famine, irréversibilité, récompense ciblée, réussite simultanée, passage de région et défaite ; périmètre de L4 fixé.

## 4. L1 — Fondations du moteur v2

Livrable : moteur capable de porter les nouveaux systèmes, encore avec du contenu minimal.

- [ ] Versionner RunState ; ajouter les zones brûlées, ressources, effets temporaires, marqueurs de tour/région et décisions en attente.
- [ ] Séparer les définitions de contenu des instances de membres, pouvoirs, équipements, rencontres et récompenses.
- [ ] Donner aux bonus une durée explicite : action, tour, région, voyage ; les données de campagne appartiennent à un état séparé.
- [ ] Introduire une file d’effets et de décisions bornée ; les choix font l’objet de commandes validées dans le domaine.
- [ ] Déplacer la récompense automatique actuellement déclenchée par App vers le moteur pour que navigateur, sauvegarde et simulation aient les mêmes règles.
- [ ] Supporter les cibles, sources et gardes de déclenchement une fois par tour/région. Pas de langage de script arbitraire.
- [ ] Définir l’ordre de résolution, les priorités de victoire et de défaite et la prévention des boucles.
- [ ] Conserver des événements atomiques pour la présentation. Éviter les traces récursives et borner leur mémoire.
- [ ] Prévoir une sérialisation des commandes et un rejeu de partie dès maintenant ; pas de couche réseau à ce stade.

Tests : commande invalide atomique, état d’entrée intact, un membre dans une seule zone, identifiants stables, effets expirant exactement au bon moment, limites de déclenchement, annulation de présentation sans changement de règles et rejeu déterministe.

Sortie : un tour v2 complet exécutable sans navigateur et rejouable depuis sa graine et ses commandes.

## 5. L2 — Ressources, famine et issues de partie

Livrable : survie réellement jouable avec conséquences explicites.

- [ ] Vivres, coût de fin de tour, ravitaillement et transition ; valeurs isolées dans la configuration.
- [ ] Commandement renouvelé au bon moment ; coût des pouvoirs ; aucune consommation si une commande échoue.
- [ ] Famine 1, 2, 4… et zone brûlée ; aucune résurrection ordinaire ; propagation entre réserves selon les règles approuvées.
- [ ] Épuisement et soins, sans repli ; effets de la perte d’un membre engagé sur les conditions de son objectif.
- [ ] Défaites distinctes : disparition, épuisement irrécupérable, blocage.
- [ ] Remplacer le détecteur de progression actuel : sa simple addition des bonus et la présence d’un minion libre ne couvrent pas les nouvelles règles.
- [ ] En cas de difficulté à prouver un blocage, garder un résultat « indéterminé » plutôt que provoquer un faux game over. Tester les états certifiés et les cycles sans progression ; définir les limites de recherche avant livraison.
- [ ] Produire une prévision des conséquences hors famine via une fonction de domaine sans effet sur la partie ni consommation du hasard.

Tests : 1/2/4 avec quantités insuffisantes, pioche vide, pouvoirs épargnés, ordre des réserves, reprise alimentaire, dernier spécialiste perdu, objectif prêt avant famine, refus du repli et des réaffectations, décisions en attente, impossibilité de contourner la faim par affectation générale.

Sortie : scénarios de sauvetage et trois défaites reproduits dans le moteur et expliqués à l’écran.

## 6. L3 — Objectifs, récompenses et construction de caravane

Livrable : une collection courte proposant plusieurs stratégies.

- [ ] Conditions simples, ET/OU, minimum de participants si nécessaire, maintien sur plusieurs tours et échéances ; aucun plafond de participants.
- [ ] Danger annoncé ; délai de grâce des nouveaux lieux ; politique de cible claire.
- [ ] Préparatifs du principal plutôt qu’un simple quota générique.
- [ ] Récompenses propres aux lieux : vivres, soin, repérage, récupération, équipement et sélection de carte.
- [x] Ajouter le recrutement de nouveaux membres pendant le voyage comme récompense de certains objectifs : choisir entre deux cartes présentées visuellement, ou ignorer. Prévoir des membres propres aux régions pour construire une caravane différente à chaque partie.
- [ ] Cadrer et équilibrer le recrutement : fréquence des offres, éventuel coût en vivres, zone et moment d’arrivée des recrues (en cohérence avec le renouvellement de main), impact sur la famine et la durée du voyage. Les coûts et valeurs restent à valider.
- [x] Étendre le moteur aux créations de cartes : identifiants uniques, comptage dynamique, sauvegarde/rejeu et tests de conservation après recrutement, refus et perte définitive.
- [ ] Choix ciblés via commandes ; gain univoque automatique ; aucune fenêtre de simple acquittement.
- [ ] Élan de réussite simultanée si sa règle est approuvée ; plafond et expiration.
- [ ] Trois talents de membres et deux bannières pour la première tranche ; un équipement par membre.
- [ ] Encadrer les effets de retour en main et de production pour empêcher les chaînes infinies.
- [ ] Aucune obligation d’ajouter une carte : prévoir le refus des recrutements/offres si les règles le permettent.

Contenu L4 : huit objectifs couvrant effort, coordination, tenue, précision, opportunité et dilemme ; un principal avec deux méthodes de préparation ; deux ou trois pouvoirs utiles à chaque stratégie.

Sortie : au moins deux plans viables identifiés sur des graines de test, dont un qui n’utilise pas la même bannière. Ce n’est pas une preuve de viabilité générale.

## 7. L4 — Première région complète, jalon de décision

Livrable : une région jouable dans la DA existante, utilisable pour tester les nouvelles règles.

- [ ] Plateau à dimensions stables, main superposée, cibles d’affectation par surbrillance et clavier.
- [ ] Vivres, commandement, coût d’un pouvoir et prochaine famine visibles sans bandeau envahissant.
- [ ] Prévision près de la fin de tour : réussites, menaces locales et possibilités de départ ; aucune prévision de famine ni révélation de victimes.
- [ ] Pouvoirs rares inspectables et effet prévisualisé avant engagement irréversible.
- [ ] Gains automatiques en panneaux flottants ; fenêtres uniquement pour des choix réels, y compris une récompense unique avec plusieurs options.
- [ ] Apparitions, sorties, soins, brûlures et expirations présentés successivement aux vitesses ×1/×2/×4 ; réduction des mouvements.
- [ ] Sons distincts pour famine, brûlure, ravitaillement et préparatif ; hiérarchie évitant une avalanche sonore.
- [ ] Une aide courte et des explications contextuelles ; éviter d’augmenter le texte permanent du plateau.

Validation : parcours victoire, sauvetage après première famine et trois défaites ; absence de sauts de mise en page ; cibles utilisables à 1440×900, 1366×768 et 390×844. Accès à toutes les cartes et décisions même si elles dépassent l’espace disponible.

Tester avec un premier petit groupe de joueurs découvrant le jeu. Relever les incompréhensions et les décisions prises sans guidance. Ne pas ouvrir L5 avant que ravitaillement, engagement et récompenses soient compris et que plusieurs choix paraissent défendables.

## 8. L5 — Arbre de trajet et expédition entière

Livrable : premier voyage complet de 20–30 minutes.

- [ ] Modèle de carte de routes : nœuds, arêtes, profondeur, accès conditionnels, embranchements et convergence.
- [ ] Choix irréversible par commande ; objectifs ouvrant des liaisons ; révélations d’éclaireurs.
- [ ] Générateur déterministe vérifiant accès aux préparatifs, composition des rencontres et budgets minimaux. Distinguer contraintes statiques et preuve de victoire.
- [ ] Réserve de rencontres finie ; pas de ferme infinie de vivres ou de récompenses.
- [ ] Construire d’abord deux identités contrastées pour tester le trajet, puis étendre aux six.
- [ ] Principaux régionaux, camp intermédiaire, soins, récupération et finale commune annoncée.
- [ ] Trois caravanes initiales à budgets comparables ; recrutement, remplacement et refus de cartes.
- [ ] Sauvegarde/reprise locale versionnée : état, RNG, carte du trajet, choix, zones et effets. Sauver sur état moteur stable, pas sur l’avancement des animations.
- [ ] Tests de reprise lors d’une récompense, d’un choix de route et d’un camp. Ne pas migrer silencieusement une ancienne sauvegarde incompatible.

Budget de contenu cible à réévaluer après L4 : six régions, 24 rencontres distinctes avec réutilisation contrôlée, principaux propres aux identités, trois départs, environ douze talents, six bannières et dix pouvoirs. Produire les assets en parallèle du contenu stabilisé, sans attendre des illustrations finales pour équilibrer.

Tests : routes réellement différentes sur plusieurs graines, aucune génération avec accès obligatoire absent, ressources finies, absence de voie dominante évidente, partie entière et reprise sur bureau/petit écran.

## 9. L6 — Version pour testeurs et rejouabilité

Livrable : expédition solo partageable avec rejouabilité mesurable.

- [ ] Passe d’équilibrage sur jeux de graines de référence et nouveaux tirages.
- [ ] Simulations avec stratégies prudentes, spécialisées, gourmandes, dispersées et aléatoires légales.
- [ ] Déblocages d’options et sélection d’ensembles ; aucune puissance de campagne dans le mode rapide.
- [ ] Bilan de partie : cause de défaite, itinéraire, moments clés, graine et relance.
- [ ] Musiques/ambiances de régions, sons prioritaires et réglages du mixage ; chargement progressif des assets et compression adaptée.
- [ ] Guide de lancement, procédure de signalement et vérification depuis un dossier propre.
- [ ] Mesures locales/exportables pour les essais, sans transmission externe implicite.

Mesurer : durée médiane et dispersion, temps d’animation, causes de défaite, choix de routes, bannières dominantes, pouvoirs inutilisés, nombre de changements de plan, relance volontaire et raisons de quitter. Viser 20–30 minutes après apprentissage ; ne pas fixer un taux de victoire commercial sans observation.

Sortie : une session complète comprise sans accompagnement, défaites expliquées, plusieurs stratégies choisies volontairement et absence de blocage technique. Faire un second passage avec les testeurs après corrections.

## 10. L7 — Campagne persistante

Livrable initial : courte campagne pilote reliant quelques expéditions, pas un catalogue massif.

- [ ] État de campagne séparé : camp, bâtiments, personnages, relations, inventaire et déblocages.
- [ ] Paliers et budgets propres aux missions ; avantages permanents clairement bornés.
- [ ] Règles explicites de perte et de retour des personnages ; ne pas confondre brûlure de carte et suppression permanente d’un personnage nommé.
- [ ] Défaite d’expédition sans effacement du camp ni des déblocages.
- [ ] Progression narrative et choix de préparation ; export des options débloquées vers le rapide, sans transfert des bonus numériques.
- [ ] Sauvegardes versionnées, récupération après corruption et tests de mise à niveau.

Sortie : une victoire et une défaite de campagne ont chacune des conséquences persistantes compréhensibles ; rejouer une mission n’autorise pas une ferme infinie annulant tous ses risques.

## 11. L8 — Concurrence entre caravanes

Étape L8a : prototype à deux joueurs, sans serveur de production, pour éprouver les règles.
- [ ] Contrats communs et caravanes indépendantes ; préparation puis révélation simultanée.
- [ ] Cas de plusieurs réussites, investissement perdu, compensation, égalité et fin de manche.
- [ ] Mesurer frustration, lisibilité des intentions et rentabilité des stratégies de perte volontaire.
- [ ] Budgets égaux et accès commun aux cartes, sans avantage de collection ni bonus de campagne.

Étape L8b, seulement si L8a fonctionne : réseau de production.
- [ ] Serveur autoritaire, validation des commandes, authentification appropriée au mode retenu et distribution des informations cachées.
- [ ] Le client ne reçoit ni RNG future ni main adverse ni décisions secrètes avant révélation.
- [ ] Protocole versionné, identité des commandes, protection contre doublons et rejeu.
- [ ] Déconnexion, reconnexion, abandon, échéances de préparation et synchronisation de manche.
- [ ] Tests de désynchronisation, commandes tardives et résultats simultanés ; charge selon les besoins mesurés.

Le déterminisme du solo facilite les tests, mais ne remplace ni le serveur autoritaire ni la protection des informations cachées. Ne pas promettre classement, matchmaking ou campagne compétitive dans cette tranche.

## 12. Organisation du code et des contenus

Étendre les responsabilités existantes plutôt que tout déplacer en une fois :
- content : définitions des régions, rencontres, caravanes, talents, équipements et bannières ; identifiants stables.
- domain : ressources/survie, conditions, effets, décisions/récompenses, progression, trajet et campagne isolée.
- application : orchestration des commandes, sauvegarde/rejeu et présentation successive.
- ui : plateau, main, carte du trajet, camp, aperçu de tour et fenêtres de décision séparés.
- infrastructure : stockage versionné, audio et assets ; réseau seulement en L8b.
- tests : scénarios métier et propriétés transversales ; scripts de simulation indépendants de l’interface.

Éviter de concentrer le moteur de règles dans App.js ou un unique fichier d’effets universel. N’extraire des abstractions qu’après deux usages concrets.

## 13. Risques à surveiller

| Risque | Réponse prévue |
|---|---|
| Empilement de systèmes sans plaisir supplémentaire | Jalon humain L4, contenu court, effets limités |
| Famine frustrante ou exploitable | Règle consultable, pertes constatées après résolution, tests de compteur régional |
| Faux game over par blocage | Preuves ciblées, recherche bornée, cas indéterminé non fatal |
| Itinéraires injouables ou dominants | Contraintes de génération + bots divers + choix humains |
| Boucles de récompenses et retours en main | Budgets et limites de déclenchement, tests de propriétés |
| Traces/sauvegardes trop lourdes | Journal sans snapshots récursifs, historique borné, rejeu compact |
| UI surchargée et temps d’animation trop long | Plateau fixe, détails à la demande, mesure en session |
| Campagne détruisant l’équilibre du rapide/multi | États, budgets et avantages séparés |
| Multijoueur commencé trop tôt | Prototype de règles avant infrastructure réseau |

## 14. Prochaine action concrète

Commencer L0 puis L1/L2 pour obtenir le premier tour de survie v2. Premier résultat à montrer : affecter des membres, payer un pouvoir, constater la famine, terminer un objectif, recevoir son gain et constater une brûlure sans aucun déplacement du plateau. Ne pas modifier prototype/ ; ne pas considérer ce plan comme une autorisation de publier ou déployer.


## Avancement — fondation v2, 24 octobre 2026

Première partie de L1 et cas de survie de L2 implémentés dans app/src/domain/v2/, sans bascule du jeu affiché. Registres de commandes/conditions/effets, réactions limitées, file bornée, décisions sérialisables, rejeu, zones exclusives et modificateurs à durée explicite. Famine, commandement, pouvoirs ciblés et pipeline de tour exercés par 17 tests dédiés.

L1/L2 ne sont pas déclarés entièrement terminés : transition de région, validation exhaustive de contenu, détection de blocages pour les nouvelles mécaniques, catalogue complet et intégration interface restent ouverts. La fondation contient quatre rencontres de référence ; ce ne sont pas les huit rencontres finales.


## Avancement — région v2 jouable, 24 octobre 2026

Première région raccordée sous /?engine=v2, ancienne version conservée à la racine. Huit rencontres, préparatifs, tenue, échéances, paiement alternatif, soins/équipements/protection/repérage ciblés, trois talents, deux bannières et ordre de résolution. 70 tests passent, 100 simulations de robustesse terminées. Parcours navigateur de sortie et de famine vérifiés. Rapport détaillé : region_v2_livraison.md.

L4 reste un jalon à valider avec des joueurs : la graine de référence permet une sortie en deux tours et demande une passe d’équilibrage. L5 (trajet complet et sauvegarde) non commencé.


## Prochaine tranche — difficultés, 25 octobre 2026

- [ ] Ajouter trois configurations de difficulté : Normal (camp actuel : 4 soins, +3 vivres), Difficile (réglage proposé : 2 soins, +1 vivre), Très difficile (0 soin distribuable, 0 vivre au camp). Référence : design/regles-v2.md, section Difficultés prévues.
- [ ] Isoler les aides du camp dans la configuration de partie ; conserver les récompenses des objectifs et la récupération régionale des épuisés à 1 PV.
- [ ] Choisir la difficulté avant le départ, Normal par défaut ; afficher le choix et le conserver pendant le voyage, dans la sauvegarde et le rejeu.
- [ ] Comparer les quatre profils sur les mêmes graines, caravanes et parcours pour chaque difficulté. Relever victoires, blocages, famines, pertes et usure régionale ; valider les valeurs proposées du mode Difficile après essais.
- [ ] Vérifier les plafonds, camps à zéro aide, compatibilité des sauvegardes et invariance du mode Normal. Aucun mode supplémentaire n’est encore livré.

### Recrutement livré — 25 octobre 2026

Offre facultative sur le Convoi des blessés et ses variantes régionales : une recrue parmi deux cartes affichées, ou ignorer ; consultation du plateau possible. Une offre par objectif fini et donc au plus une par région avec le catalogue actuel. Quatorze définitions régionales utilisant les portraits existants. Première version sans coût additionnel en vivres ; arrivée dans la défausse, puis pioche normale. Équilibrage et fréquence restent à mesurer.

## Lot livré — départ, bilan et soutien, 25 octobre 2026

- [x] Sélection des trois difficultés avant départ, configuration commune moteur/simulations, sauvegarde et reprise dans le bon mode.
- [x] Graine aléatoire par défaut, saisie facultative et rejeu du départ depuis le bilan ; graine et mode consultables.
- [x] Bilan avec cause finale, effectifs et état des objectifs/préparatifs, détails des membres, export JSON local et nouvelle expédition. Pagination et zone stable sur fenêtre étroite.
- [x] Deux pouvoirs de soutien gagnés sur les autels : soin ciblé et protection ciblée, 1 commandement et épuisement régional. Talents sur quelques recrues et bonus d’Intendance commun limité.
- [x] Nouvelle campagne de 720 parties sous les règles courantes ; résultats conservés séparément des anciennes matrices.

À poursuivre : équilibrage avec joueurs, génération de trajets et accès conditionnels, déblocages, campagne et concurrence multijoueur. Aucun de ces modes ultérieurs n’est annoncé comme livré par ce lot.
