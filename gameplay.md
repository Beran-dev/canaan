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
