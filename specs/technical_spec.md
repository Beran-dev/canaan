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
  - playerHp, resources, relics, metagameProgress

3) Boucle de jeu (MVP)
- Setup run: init `RunState` avec deck, level, objectifs (1 principal + 2 secondaires).
- Tour du joueur (phase principale):
  1. Piocher jusqu'à mainSize (MVP: 5 au départ). Option: bouton "Piocher" pour contrôles manuels.
  2. Jouer / attacher cartes: drag-and-drop d'une carte de la `hand` vers l'`objective` désirée.
  3. Résolution immédiate: à l'attachement, appliquer effets "onPlay" et recalculer influence.
  4. Vérification objectifs: si `sum(influence) >= threshold` alors objectif validé.
  5. Résolution ennemis/environment (MVP: minimal ou scripté entre-niveaux).
- Validation secondaire: déplacer cartes attachées vers discard, appliquer récompense (ex: piocher 1), puis remplacer l'objectif secondaire par un nouveau `Objective` aléatoire.
- Validation principale: fin du niveau → déplacer attachés vers discard, level++, générer nouveaux objectifs, accorder récompense plus importante.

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
  - `DeckView`: bouton piocher, compte deck/discard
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
- Tests unitaires: fonctions de règles (calcul influence, résolution d'effets) couverts par tests JS.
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
- Implémenter: deck/hand/discard, drag-drop, objectifs (main+2 secondaires), remplacement secondaire, progression de niveau, thème swap via `theme.json`.
- Tests manuels: vérifier attachement, complétion secondaire (remplacement), complétion principale (niveau++), persistance minimale.

15) Comment lancer (pour développeur)
- Depuis la racine du workspace ouvrir `specs/technical_spec.md` pour lire cette spec.
- Lancer le prototype localement (voir `prototype/README.md`).

Fichiers liés:
- Prototype: [prototype/index.html](prototype/index.html)

Fin de la spécification technique MVP.
