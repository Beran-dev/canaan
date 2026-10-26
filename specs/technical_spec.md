# Spécification technique — Card Roguelite Prototype

Résumé
- Objectif: documenter l'architecture, les modèles de données, l'API UI et le flux de jeu pour le prototype HTML/JS (data-driven, thème interchangeable).
- Emphase: gameplay (objectifs, attachement de cartes, résolution) et architecture simple pour faciliter theming et extension.

1) Architecture générale
- Frontend: plain ES6 JavaScript (module pattern), DOM + CSS pour UI; Canvas non requis pour MVP.
- Structure modulaire: modules `state`, `deck`, `ui`, `rules`, `assets`.
- Data-driven: cartes/objectifs/themes décrits en JSON; UI charge un fichier `theme.json` contenant chaînes, images et sons.
- Assets: dossier `assets/{theme}/images` et `assets/{theme}/audio`.

2) Modèles de données (JSON)

- Card
  - id: string (ex: "c001")
  - name: string
  - type: "minion" | "action" | "relic" | "special"
  - influence: number (valeur par défaut pour attachement)
  - cost: number (optionnel)
  - text: string (description)
  - tags: [string]
  - effects: [Effect] (voir section Effets)

- Objective
  - id: string ("main", "sec0")
  - type: "main" | "secondary"
  - threshold: number
  - attached: [CardInstance] (cartes attachées pendant le run)
  - meta: object (pour description, image, récompenses possibles)

- CardInstance
  - uid: string (instance unique)
  - cardId: string
  - owner: "player" | "opponent"
  - currentProperties: object (modifiable par effets)

- RunState
  - level: number
  - deck: [CardId]
  - discard: [CardId]
  - hand: [CardInstance]
  - objectives: [Objective]
  - completedSecondaryCount: number
  - status: "playing" | "won" | "lost"
  - playerHp, resources, relics, metagameProgress

3) Boucle de jeu (MVP)
- Setup run: init `RunState` avec deck, niveau 1, une main de cinq cartes, un objectif principal et quatre objectifs secondaires ; `completedSecondaryCount` commence à zéro.
- Début du tour : piocher jusqu'à cinq cartes en main. Une récompense peut dépasser cinq cartes.
- Phase joueur : jouer autant de cartes que souhaité en attachant des minions ou en activant des pouvoirs, puis terminer le tour. Un pouvoir joué est défaussé.
- Résolution de fin de tour : évaluer tous les secondaires actifs ; résoudre ceux qui satisfont leur condition, donner leur récompense, déplacer leurs cartes attachées en défausse, incrémenter le compteur cumulatif et remplacer ces objectifs. Les nouveaux objectifs n'agissent qu'au tour suivant.
- Évaluer ensuite le principal, seulement si le quota cumulatif est atteint (deux secondaires aux niveaux 1–2, trois au niveau 3). S'il est résolu, défausser toutes les cartes encore attachées aux objectifs et passer au niveau suivant.
- Enfin appliquer une fois la pression configurée de chaque secondaire encore actif et non résolu. Les pouvoirs positifs de pioche sont des récompenses déclenchées à la résolution, jamais un effet répété d'objectif incomplet.
- Au changement de niveau, conserver main, deck et défausse ; restaurer les minions épuisés et les ajouter à la défausse. Au début du niveau suivant, piocher jusqu'à cinq.
- La victoire suit la résolution du principal de niveau 3. La défaite est vérifiée en fin de tour s'il ne reste aucun minion vivant dans la main, le deck, la défausse ou un objectif actif alors que le principal reste à résoudre.
4) Mécanique d'attachement & influence
- Attachement: quand une carte est jouée, elle devient une `CardInstance` attachée à l'`Objective.attached`.
- Influence de l'objectif: somme des `currentProperties.influence` de toutes les instances attachées plus modificateurs globaux.
- Contestation: certains effets peuvent retirer `influence` d'un objectif ou déplacer une `CardInstance` vers un autre objectif.
- Affichage: barre de progression (%) calculée = clamp(total/threshold*100).

5) Effets de cartes (modèle)
- Un `Effect` est un objet JSON décrivant un actionnaire simple: { trigger, action, params }
  - trigger: "onPlay" | "onAttach" | "onResolve" | "passive" | "onDiscard"
  - action: "modifyInfluence" | "draw" | "moveCard" | "damage" | "grantRelic" | "shuffle"
  - params: libre

Exemples:
- { trigger:"onPlay", action:"modifyInfluence", params:{target:"self", amount:2} }
- { trigger:"onResolve", action:"draw", params:{count:1} }

6) Système d'événements et moteur de règles
- Un bus d'événements interne (`emit(event, payload)` / `on(event,fn)`) pour séquencer effets et réactions.
- Lorsqu'une carte est jouée: `emit('card.played', {instance, targetObjective})` → `rules` exécute effets liés au trigger `onPlay` puis `onAttach`.
- Les effets sont atomiques et appliqués séquentiellement; implémenter une petite queue d'effets pour éviter reentrancy.

7) UI / API d'interactions
- Composants principaux:
  - `DeckView`: action de fin de tour et compte deck/discard
  - `HandView`: rendu cartes jouables (draggable)
  - `ObjectiveView`: zone droppable, liste d'attached, meter
  - `LogView` / `PopupView` pour récompenses
- Drag-and-drop: utiliser `HTML5 Drag & Drop` pour MVP; abstraction simple `ui.dragStart(cardId)` `ui.drop(targetId)`.
- Indicateurs: survol d'objectif montre `potential influence` (somme + card.influence) avant drop.
- Accessibility: permettre 'play to target' via clavier (select card → select objective) et provide aria-labels.

8) Data-driven Theming
- `theme.json` structure minimale:
  - name, description
  - images: { cardBack, objectiveBg, icons... }
  - audio: { sfxPlay, sfxComplete, musicLoop }
  - strings: { drawBtn: "Piocher", ... }
- UI charge `assets/{selectedTheme}/theme.json` à l'init et mappe images/sfx/strings.

9) Sauvegarde & persistance
- Sauvegarde locale: `localStorage` pour metagame progress et options.
- Run autosave: optionnel (serialiser `RunState` dans localStorage pour reprise).

10) Format des assets et arborescence conseillée
- /prototype (MVP: déjà présent)
- /assets/{theme}/images/*.png
- /assets/{theme}/audio/*.ogg
- /data/cards.json (pool de cartes)

11) Tests & métriques (MVP)
- Validation du MVP : parties manuelles complètes ; des tests automatisés pourront être ajoutés ensuite.
- Playtests: paramètres tunables pour thresholds/main deck size, enregistrer durée moyenne de run et nombre de runs par utilisateur (via simple compteur localStorage).

12) API publique JS (fonctions clefs)
- `Game.init(options)`
- `Game.draw(n)`
- `Game.playCard(cardUid, objectiveId)`
- `Game.getState()`
- `Game.on(event, handler)`

13) Extensions futures
- Multi-factions, IA ennemie, boutique entre niveaux, écran de progression metagame, équilibrage via fichiers CSV/JSON.

14) MVP Deliverables et checklist
- Implémenter: deck/hand/discard, minions/pouvoirs, drag-drop, un principal + quatre secondaires, remplacement secondaire, compteur cumulatif, résolution de fin de tour, trois niveaux, victoire/défaite et redémarrage.
- Vérification manuelle: vérifier attachement, récompenses, pression de fin de tour, remplacement, progression des trois niveaux, défaite, victoire et redémarrage.

15) Comment lancer (pour développeur)
- Depuis la racine du workspace ouvrir `specs/technical_spec.md` pour lire cette spec.
- Lancer le prototype localement (voir `prototype/README.md`).

Fichiers liés:
- Prototype: [prototype/index.html](prototype/index.html)

Fin de la spécification technique MVP.

## Décisions fonctionnelles du MVP

Cette section prévaut sur les options génériques et livrables futurs décrits plus haut. Les règles détaillées sont dans `gameplay.md`, section 13.

- Un run comporte trois niveaux ; cinq cartes en main au départ et pioche en début de tour jusqu’à cinq. Les récompenses peuvent dépasser cinq cartes. Pas de bouton de pioche manuelle illimitée.
- Le joueur joue des minions et pouvoirs, puis termine son tour. La résolution se fait à la fin du tour : secondaires atteints, principal atteint si son quota cumulatif est atteint, puis pression des secondaires actifs non résolus.
- Un principal et quatre secondaires actifs sont présents par niveau. Les secondaires remplacés ne diminuent pas le compteur cumulatif : quota de deux aux niveaux 1–2 et trois au niveau 3. Un objectif résolu ne se déclenche qu’une fois ; un objectif fraîchement remplacé commence à agir au tour suivant.
- Les objectifs secondaires donnent normalement +1 carte à leur résolution ; « Étude du camp » réduit de 1 le seuil du principal. Les effets persistants des objectifs incomplets sont négatifs ou absents, sans pioche récurrente. Le principal fait passer au niveau suivant et récupère les minions épuisés.
- Les pouvoirs joués vont à la défausse. Les blessures des minions survivent à la défausse ; les minions à 0 PV sont épuisés jusqu’au prochain niveau, où ils sont restaurés et ajoutés à la défausse.
- La victoire suit le principal du niveau 3. La défaite est déclenchée en fin de tour lorsqu’aucun minion vivant n’est accessible dans la main, la pioche, la défausse ou les objectifs actifs et que le principal reste à résoudre.
- La configuration retenue est d’abord codée simplement. Le chargement de toutes les cartes/objectifs/thèmes depuis JSON, la sauvegarde, les tests automatisés et les systèmes de méta-progression ne sont pas des prérequis du prototype jouable.


## Règle validée le 21 octobre 2026 — pouvoirs épuisés

Les trois pouvoirs de renforcement (guerre, science, travail) portent la propriété exhaustOnUse et rejoignent la zone des cartes épuisées après usage. Ils ne sont ni défaussés ni remélangés pendant le niveau en cours. Au passage au niveau suivant, les pouvoirs épuisés redeviennent prêts et rejoignent la défausse, avec les minions récupérés. Les bonus de domaine sont remis à zéro sur tous les minions ; les blessures des survivants restent conservées. Les pouvoirs de pioche et de rappel continuent à être défaussés normalement. Cette décision prévaut sur les mentions antérieures excluant les pouvoirs épuisés du MVP.
