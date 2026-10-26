> **Référence de conception actuelle — 24 octobre 2026 :** [Règles de la refonte v2](design/regles-v2.md). Ce fichier conserve le questionnaire et les règles historiques du prototype. En cas de divergence, la v2 prévaut pour la conception future ; elle ne décrit pas encore les fonctionnalités implémentées.

# Gameplay — questions de conception

Merci de répondre directement dans ce fichier.

## 1) Cadre du jeu

- Quel univers / thème général souhaites-tu pour le jeu ?
- L’idée est-elle de rester dans un univers "fantasy/steampunk/etc." ou de rester neutre pour laisser plus de liberté ?
- Le jeu doit-il paraître plus "card battler", "roguelite", ou "puzzle/tactical" ?


*Reponse:*
J'aimerai l'adapter sur plusieurs themes, sci-fi, steampunk, etc... mais le premier jet sera fait sur du medfan, ou plutot de l'antique-fantastique. 
Le nom du proto "Canaan" fait reference a la terre promise, l'idée est de guider une tribut vers le pays promis (en reférence à Moise). L'aspect fantastique nous laisse beaucoup de liberté, inutile de rester figer sur l'histoire de Moise.
L'idée est de faire un roguelite ou le joueur attribut ses ressources sur des objectifs afin de passer au niveau supérieur, si il eparpille trop ses forces, il n'y arrivera pas, donc il y a un coté tactique aussi.


## 2) Cible de jeu

- Quel est le niveau de difficulté cible ?
  - très accessible pour démo / casual
  - moyen / tactique
  - difficile / exigeant
- Le jeu doit-il être plus orienté vers le calcul, la synergie, ou la variété des effets de cartes ?

*Reponse:*
Le jeu se veuy tactique, des modes de difficulté supérieur le rendrons très exigent;


## 3) Cartes

- Quelles sont les familles de cartes que tu veux voir ?
  - minions
  - actions
  - buffs / debuffs
  - ressources / énergie
  - effets globaux
  - cartes de combo
- Doit-on avoir des cartes de type distincts avec des effets différents ?
- Souhaites-tu des cartes rares / légendaires plus fortes ?


*Reponse:*
Pour le moment on peut avoir deux types de carte: minion et pouvoir.
Une carte minion est une carte que tu peux affecter a une base pour la résoudre.
Un minion est caractérisé par son influence sur plusieurs domaines:
* guerre 
* science
* travail
Certaines bases demandrons de l'influence "guerre" tandis que d'autre de l'influence "science".
Un minion a également un nombre de "point de vie" lui permettant de rester sur le terrain si jamais il prend des blessures. (les objectifs peuvent infliger des blessures)


Les carte pouvoirs ne sont pas afféctées a une base, leurs effet peuvent varier grandement; voici quelques exemple de pouvoir:
* piocher une carte pour chaque objectif déjà accompli sur le niveau
* augmente l'influence guerre de tout vos minion sur le terrain
* renvoi un minion dans votre main

Oui il y aura un système de rareté. 


## 4) Système de progression

- Le jeu doit-il avoir une progression de niveau simple ou plus complexe ?
- Souhaites-tu des récompenses à chaque objectif principal ?
- Voudrais-tu des améliorations permanentes entre niveaux (upgrade, relic, bonus permanent) ?
- Le prototype doit-il garder un niveau unique ou viser plusieurs niveaux / runs ?


*Reponse:*
Le jeu se veut simple, mais avec une difficulté exponentielle;
Il y a une récompense mineure a chaque objetif secondaire, exemple, gagner une nouvelle carte, de l'or, obtenir un buff, etc..
Il y a une grande récompense à vaincre l'objectif principal, le vaincre fait passer au niveau suivant. Et oui il pourrait y avoir des améliorations permanantes comme tu le suggère.
Le proto doit gérer au moin trois niveau de difficulté croissante. 

## 5) Objectifs

- Quelle est la meilleure façon d’exprimer un objectif ?
  - seuil de puissance totale
  - combinaison d’attributs
  - type de cartes spécifiques
  - cartes jouées dans un ordre précis
  - conditions de terrain / environnement
- Souhaites-tu que les objectifs secondaires soient plus variés ou plus homogènes ?
- Les objectifs doivent-ils rester visuellement lisibles en queue de jeu ?

*Reponse:*
Un objectif est rempli si les cartes qui lui sont affectés permettent de remplir les critères.
L'objectif principal doit être difficile, voir impossible à accomplir au premier tour. Certains objectifs secondaire permettrons de faire baisser le seuil de l'objectif principal.
Oui les objectif secondaires doivent etre variés et offrir des recompenses variées afin de laisser au joueir le choix de sa stratégie.
Je ne comprends pas ta derniere question.



## 6) Règles de combat / résolution

- Quelle est la logique de résolution de l’objectif ?
  - somme des valeurs de cartes
  - maximum d’une valeur
  - cartes avec effets d’activation
  - comparaison avec une cible ennemi / seuil global
- Le système doit-il inclure des effets de blocage, bonus, ou malus ?
- Doit-on avoir des cartes qui affectent les objectifs déjà joués ?

*Reponse:*
La resolution est faite à chaque fin de tour; si les critères de résolution sont remplis (il peut y en avoir plusieurs), alors l'objectif est retiré du plateau, le joueur obtient la récompense, et les minions associés sont mis à la defausse, .
exemple de recompense:
* la difficulté de l'objectif principal est diminuée
* le joueur gagne une carte ou une autre ressource
* les minions attachés sont soignée avant d'etre defaussé


Après la résolution, les objectifs non resolus appliquent leurs effets. Certains n'ont pas d'effets nefastes, d'autre en ont.
exemple d'effet de fin de tour:
* Un minion aléatoire est défaussé de l'objectif
* Tous les minions attachés a l'objectif prennent une blessure
* La difficulté de l'objectif principal augmente


## 7) Deck / pioche

- Le deck doit-il avoir une taille fixe ?
- Souhaites-tu une logique de mulligan ou de sélection de départ ?
- Faut-il pouvoir piocher des cartes spéciales ou seulement des cartes de base ?
- Les cartes doivent-elles être supprimées du deck après usage ?

*Reponse:*
Le deck n'a pas de taille fixe.
Une fois epuisé, la défausse est mélangée et constitue la nouvelle pioche.

Usage des cartes:
* Une carte "defaussée" est mise a la defause, elle pourra etre reutilisée une fois remélangée au deck. NB: les carte minions conservent leurs blessures malgré la defausse/pioche.

* Une carte "epuisée" est retirée temporairement de la partie. Un minion est automatiquement epuisé si il n'a plus de pv. Certaine carte pouvoir sont également épuisée après usage. Le joueur récupère dans son deck les cartes épuisées au prochain niveau.

* une carte "brulée" est définitivement perdue, elle est retirée du deck et n'est plus accessible.


## 8) Endgame / fail state

- Quel est le mauvais état à éviter ?
  - deck vide
  - pas assez de cartes pour remplir un objectif
  - aucun objectif valide
- Souhaites-tu un système de "fin de run" simple, ou un système plus riche avec score / survivance ?

*Reponse:*
En effet, si un joueur n'a plus assez de carte pour remplir les objectifs, c'est gameover.
Dans le proto il n'y a pas de suite à la fin de run. Mais dans le jeu final, il y aura du "die and retry" avec des améliorations pour les prochains run.


## 9) UX / interface

- La main doit-elle être très compacte ou plus grande ?
- Souhaites-tu un panneau d’information plus explicite (effet, type, valeur) pour chaque carte ?
- Préfères-tu un focus plus "tactique" ou plus "beau / premium" visuellement ?

*Reponse:*
Il faut que les infos des cartes soient visibles. Un compromis entre beau et lisible serait souhaitable.

## 10) MVP à valider

- Quel est le critère le plus important pour considérer ce prototype comme réussi ?
  - la boucle de jeu est satisfaisante
  - la stratégie est intéressante
  - le visuel est convaincant
  - la rejouabilité paraît bonne

*Reponse:*
Tout cela mon capitaine !


## 11) Questions de direction

- Veux-tu prioriser les mécaniques, le visuel, ou la rejouabilité ?
- Est-ce que le prototype doit surtout servir à tester le gameplay, ou à présenter une vision de jeu plus aboutie ?
- À partir de quel niveau de complexité serais-tu satisfait pour passer en version plus sérieuse ?

*Reponse:*
Le proto privilégie la mécanique, mais le reste ne doit pas etre oublié.
On discutera d'une version "client" plus tard.

## 12) Réponses rapides

Tu peux répondre sous cette forme :

- 1) Univers :
- 2) Difficulté cible :
- 3) Types de cartes :
- 4) Progression :
- 5) Objectifs :
- 6) Résolution :
- 7) Deck :
- 8) Fin de partie :
- 9) UX :
- 10) MVP :

Merci.

## 13) Règles de référence du prototype jouable

Cette section fixe le périmètre du prototype et prévaut sur les pistes exploratoires ou les propositions antérieures de ce questionnaire.

### Mise en place et tour

- Une partie comprend trois niveaux, de difficulté croissante. Le joueur commence le niveau 1 avec cinq cartes en main.
- Au début de chaque tour, le joueur pioche jusqu’à avoir cinq cartes en main. Une récompense peut faire dépasser cette taille ; il n’y a pas de défausse automatique.
- Pendant son tour, le joueur peut jouer autant de cartes de sa main qu’il le souhaite : affecter un minion à un objectif ou jouer un pouvoir. Il termine son tour avec l’action « Fin du tour ».
- Les pouvoirs de pioche et de rappel sont défaussés après leur effet. Les trois pouvoirs de renforcement sont épuisés après usage et indisponibles jusqu’au prochain niveau. La pioche est remélangée seulement lorsqu’une pioche est nécessaire et que le deck est vide.

### Objectifs et fin de tour

- Chaque niveau présente un objectif principal et quatre objectifs secondaires actifs.
- Les objectifs secondaires validés sont remplacés par de nouveaux objectifs. Un compteur cumulatif propre au niveau conserve le nombre de validations, même après ces remplacements.
- Le principal nécessite deux secondaires validés aux niveaux 1 et 2, et trois au niveau 3. Il peut recevoir des minions avant son déblocage, mais ne peut pas être validé tant que ce quota n’est pas atteint.
- À la fin du tour, les objectifs secondaires actifs sont évalués d’abord. Tous ceux qui satisfont leur condition sont résolus une seule fois : les cartes attachées vont à la défausse, puis le secondaire est remplacé. Pour chaque secondaire validé, le joueur choisit une récompense : piocher une carte ou réduire de 1 le seuil de base du principal. Les objectifs nouvellement créés ne prennent effet qu’au tour suivant.
- Le principal est évalué ensuite, en tenant compte des secondaires validés pendant cette résolution. S’il est débloqué et satisfait, il est résolu et termine le niveau ; toutes les cartes encore attachées aux objectifs vont à la défausse. Sa récompense est le passage au niveau suivant et la récupération des cartes épuisées.
- Enfin, chaque secondaire encore actif et non résolu qui contient au moins un minion applique une fois son effet de pression. Un objectif résolu pendant ce tour n’applique pas de pression. Les effets de pression sont négatifs ou absents ; les gains positifs sont des récompenses octroyées à la résolution, jamais des gains récurrents pour laisser un objectif incomplet.
- Les pressions qui augmentent la difficulté principale se cumulent entre elles, mais pas d’un tour à l’autre : le seuil effectif du tour suivant est le seuil de base (après les réductions de récompense) augmenté par les pressions des objectifs encore actifs, incomplets et occupés. La pression d’un objectif disparaît au tour suivant lorsqu’il est validé ou remplacé.
- Les blessures infligées réduisent les PV des minions. À 0 PV, un minion est épuisé et retiré du plateau.

### Cartes et passage de niveau

- Les cartes minion défaussées conservent leurs blessures. Les minions épuisés sont indisponibles pendant le niveau en cours.
- Lorsqu’un niveau est terminé, les minions attachés aux objectifs vont à la défausse. Les minions épuisés sont restaurés à leurs PV maximum et ajoutés à la défausse. Les pouvoirs épuisés sont également récupérés dans la défausse et redeviennent jouables. La main, la pioche et la défausse restantes sont conservées ; le niveau suivant commence avec une pioche jusqu’à cinq cartes en main.
- Les cartes brûlées, les ressources, l’or, les boutiques, les sauvegardes et la progression permanente entre les runs ne font pas partie de ce prototype.

### Fin de partie

- La victoire est accordée après la résolution de l’objectif principal du niveau 3.
- La défaite survient à la fin d’un tour si le principal n’est pas résolu et qu’il ne reste aucun minion vivant utilisable dans la main, la pioche, la défausse ou les objectifs actifs. Les minions épuisés ne comptent pas comme utilisables.
- Après une victoire ou une défaite, la partie est terminée et le joueur peut lancer une nouvelle partie.

### Paramètres de difficulté initiaux

Les valeurs actuelles servent de base d’équilibrage : seuil principal de 18 au niveau 1, augmenté de 2 par niveau ; seuils secondaires de la réserve augmentés de 1 par niveau. Ces nombres pourront changer lors des parties de validation sans modifier les règles de résolution ci-dessus.

### Précision validée le 21 octobre 2026 — durée des renforcements

Les bonus de domaine sont permanents pendant le niveau en cours : ils restent sur le minion lorsqu’il est défaussé et repioché. Au passage au niveau suivant, tous les minions retrouvent leurs valeurs de domaines initiales. Cette remise à zéro ne soigne pas les blessures des minions survivants ; la récupération des minions épuisés reste inchangée. Pour limiter leur fréquence, les trois pouvoirs de renforcement sont épuisés après usage et récupérés au niveau suivant, comme validé le 21 octobre 2026.

Un pouvoir de renforcement sans minion affecté, ou de rappel sans minion dans la défausse, n’est pas consommé : le joueur doit disposer d’une cible avant de le jouer.
