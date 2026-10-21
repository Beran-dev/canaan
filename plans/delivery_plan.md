# Plan de livraison — Prototype jouable Canaan

## Objectif

Livrer une version locale, jouable du début à la fin, qui permet de vérifier la boucle tactique de Canaan : répartir ses minions entre plusieurs objectifs, subir la pression des objectifs laissés en suspens, gagner des récompenses, puis progresser sur trois niveaux jusqu’à la victoire ou perdre la partie.

Le prototype reste une application web simple (HTML, CSS, JavaScript), lançable dans un navigateur moderne. La priorité est la cohérence des règles et la jouabilité ; l’architecture restera volontairement légère.

## Périmètre retenu pour le prototype

- Une partie solo, sans compte ni serveur.
- Trois niveaux de difficulté croissante, puis un écran de victoire.
- Deux familles de cartes : minion et pouvoir.
- Trois domaines : guerre, science et travail.
- Objectifs principaux et secondaires, avec conditions et effets de fin de tour.
- Récompenses secondaires simples : +1 carte, ou −1 au seuil principal pour « Étude du camp ». Le principal fait avancer au niveau suivant et récupère les minions épuisés.
- Blessures conservées quand un minion passe par la défausse ; minions épuisés retirés jusqu’au niveau suivant.
- Fin de partie en cas d’échec clairement détectable, notamment si le joueur ne peut plus progresser avec les cartes disponibles.
- Thèmes visuels actuels conservés comme option de présentation.

Les sauvegardes, la progression permanente entre les runs, l’économie complète (or), les boutiques, les effets avancés, une grande collection de cartes et la refonte artistique sont hors périmètre tant que la boucle de base n’a pas été validée.

## Règles retenues après l’étape 1

La règle de référence détaillée figure dans `gameplay.md`, section 13. Ces décisions sont désormais le contrat fonctionnel à implémenter :

1. Le joueur commence avec cinq cartes et pioche jusqu’à cinq au début de chaque tour. Les récompenses peuvent dépasser cinq ; il n’y a pas de pioche manuelle illimitée.
2. Le joueur peut jouer librement ses cartes, puis termine explicitement son tour. À la résolution : secondaires atteints, principal atteint si son quota est satisfait, puis pression des secondaires toujours actifs et incomplets.
3. Un objectif ne se résout qu’une fois. Les secondaires validés sont comptés pour tout le niveau, même après remplacement ; les objectifs nouvellement générés agissent à partir du tour suivant.
4. Il y a un principal et quatre secondaires actifs par niveau. Le quota est de deux secondaires aux niveaux 1 et 2, puis trois au niveau 3.
5. Les effets de pression des objectifs incomplets sont négatifs ou absents. Les gains positifs sont des récompenses de résolution, pas des gains récurrents. Les pouvoirs joués vont à la défausse.
6. Les minions gardent leurs blessures à travers la défausse. À 0 PV, ils sont épuisés jusqu’au niveau suivant, où ils sont restaurés puis ajoutés à la défausse. Le reste du deck, de la main et de la défausse est conservé entre les niveaux.
7. Les seuils de départ sont 18 pour le principal au niveau 1 (+2 par niveau) et les seuils secondaires augmentent de 1 par niveau. Ils restent à équilibrer.
8. La victoire arrive après le principal du niveau 3. La défaite arrive en fin de tour si le principal reste à résoudre et qu’il n’existe plus aucun minion vivant dans la main, la pioche, la défausse ou les objectifs actifs. Une partie terminée peut être relancée.

Les cartes brûlées, les pouvoirs épuisés, l’or, les boutiques, les sauvegardes et la progression permanente entre les runs sont hors périmètre. Les documents `gameplay.md`, `design/` et `specs/` ont été alignés sur ces décisions. Le code du prototype ne l’est pas encore : cette mise à niveau appartient aux étapes suivantes.

## Étapes de réalisation

### Étape 1 — Stabiliser les règles et le modèle de partie [x]

- [x] Définir les zones de cartes : pioche, main, objectifs, défausse et épuisées.
- [x] Définir précisément l’ordre d’un tour, la résolution des objectifs, les récompenses, la défaite et la fin du niveau.
- [x] Définir ce qui est conservé entre les niveaux : deck, défausse, blessures, cartes épuisées et seuils.
- [x] Mettre à jour les documents de conception pour qu’ils décrivent la même version des règles.

**Critère de sortie : atteint pour la documentation.** Les règles de référence sont consignées dans `gameplay.md` section 13, `design/` et `specs/`. Le code reste à aligner pendant les étapes suivantes.

### Étape 2 — Fiabiliser la boucle de tour et la résolution des objectifs [x]

- [x] Séparer les étapes « jouer des cartes », « terminer le tour », « vérifier les conditions », « résoudre les objectifs » et « appliquer la pression ».
- [x] Corriger le compteur cumulatif des objectifs secondaires validés.
- [x] Empêcher les résolutions et récompenses en double.
- [x] Choisir un ordre déterministe quand plusieurs objectifs sont atteints au même tour.
- [x] Afficher la progression du principal et ses validations secondaires requises.
- [x] Remplacer la pioche manuelle par la pioche automatique jusqu’à cinq cartes en début de tour.

**Critère de sortie : implémentation terminée.** La boucle applique l’ordre de résolution défini et conserve les validations cumulatives. Le parcours manuel complet reste prévu à l’étape 6 ; aucun test n’a été lancé pendant cette étape.

### Étape 3 — Rendre le deck et les cartes jouables [x]

- [x] Ajouter cinq pouvoirs réellement présents dans le deck, en plus des douze minions.
- [x] Implémenter les effets du MVP : piocher, renforcer un domaine des minions présents et renvoyer un minion de la défausse dans la main.
- [x] Défausser systématiquement les pouvoirs après usage.
- [x] Garder le cycle de pioche et de défausse, avec les blessures des minions conservées.
- [x] Retirer le bouton de pioche manuelle et rendre les pouvoirs activables depuis la main.

**Critère de sortie : implémentation terminée.** Les deux types de cartes et leurs interactions sont codés ; le parcours manuel complet reste prévu à l’étape 6. Aucun test n’a été lancé pendant cette étape.

### Étape 4 — Terminer la progression, la victoire et la défaite [x]

- [x] Préparer trois niveaux avec des seuils et une pression croissants.
- [x] Donner +1 carte aux secondaires par défaut, réduire le seuil principal de 1 pour « Étude du camp », puis faire avancer le niveau et récupérer les minions épuisés après le principal.
- [x] Récupérer les cartes épuisées selon la règle définie au changement de niveau.
- [x] Ajouter des écrans ou messages explicites de victoire et de défaite, avec une option pour recommencer.
- [x] Éviter qu’un joueur puisse continuer à cliquer dans une partie déjà terminée.

**Critère de sortie : implémentation terminée.** Le parcours manuel de bout en bout reste à faire à l’étape 6.

### Étape 5 — Rendre les interactions compréhensibles et accessibles [x]

- [x] Afficher clairement les valeurs de domaines, les PV, la condition, le seuil, la récompense et la pression de chaque objectif.
- [x] Expliquer les changements importants dans le journal de jeu.
- [x] Permettre les actions principales au clavier et fournir des libellés accessibles aux contrôles.
- [x] Adapter la disposition aux fenêtres étroites et faire défiler la main sur petit écran.
- [x] Garder le changement de thème fonctionnel sans en faire un préalable à la jouabilité.

**Critère de sortie : implémentation terminée.** La mise en page et l’accessibilité devront être confirmées pendant la validation manuelle de l’étape 6.

### Étape 6 — Partie de validation et équilibrage

- Faire plusieurs parties manuelles complètes avec des séquences différentes.
- Vérifier le démarrage, les pouvoirs, le remélange, les blessures, l’épuisement, le remplacement des secondaires, les trois niveaux, la victoire, la défaite et le redémarrage.
- Noter les blocages, les tours sans choix intéressant, les effets trop rentables et les seuils impossibles ou trivaux.
- Ajuster le contenu et les nombres ; éviter d’ajouter de nouvelles mécaniques tant que la boucle reste instable.
- [x] Mettre à jour le README avec les instructions de lancement et les contrôles.

**Simulations du moteur :**

- [x] Trois parties post-ajustement avec des mélanges de deck déterministes ont atteint la victoire au niveau 3 (entre 6 et 11 tours au niveau 3).
- [x] Une partie de sacrifice a épuisé les 12 minions, déclenché la défaite, puis redémarré au niveau 1 avec une main de cinq cartes.
- [x] Ces parcours ont traversé le remélange, les pouvoirs, les blessures, l’épuisement, les récompenses et le remplacement des secondaires.
- [x] Vérifier qu’une pression de +1 reste stable à +1 sur plusieurs tours, puis disparaît après validation d’« Étude du camp » (seuil de base réduit à 17 au niveau 1).
- [x] Corriger l’escalade permanente du seuil principal : la pression des secondaires incomplets s’applique au seuil du tour suivant, puis disparaît quand sa source est résolue ou remplacée.
- [x] Ajouter un rappel de quota et de priorité au principal sur la carte de l’objectif principal.
- [ ] Parcours manuel dans le navigateur et vérification visuelle de l’interface : le navigateur intégré ne peut pas accéder au serveur local dans cet environnement.

**Critère de sortie :** plusieurs parties peuvent être terminées sans intervention dans la console ou modification manuelle de l’état ; les règles sont lisibles et la difficulté permet de tester des décisions tactiques.

## Définition de « prototype jouable terminé »

Le prototype est considéré comme terminé quand un nouveau joueur peut lancer le jeu, comprendre son tour, jouer minions et pouvoirs, résoudre les objectifs et leurs conséquences, progresser sur trois niveaux, gagner ou perdre, puis recommencer — sans blocage logique connu empêchant la partie d’aboutir.

## Jalons Git

Le dépôt contient déjà le commit de référence `ce164a8` (`chore: snapshot prototype before changes`). Créer un commit après chaque étape fonctionnelle importante, en gardant l’application lançable à chaque jalon. Les essais d’équilibrage peuvent être regroupés avant le jalon final.
