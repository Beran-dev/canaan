# Modèle de données du jeu

## 1) Structure globale

```js
const game = {
  run: {
    level: 1,
    deck: [],
    hand: [],
    discard: [],
    exhausted: [],
    burned: [],
    objectives: [],
    turn: 1,
    status: 'playing',
    rewards: []
  }
};
```

## 2) Carte

```js
{
  id: 'card_001',
  name: 'Pion de guerre',
  type: 'minion',
  rarity: 'common',
  domains: {
    guerre: 2,
    science: 0,
    travail: 1
  },
  hp: 3,
  maxHp: 3,
  effects: [
    {
      trigger: 'onAttach',
      target: 'self',
      action: 'addInfluence',
      payload: { domain: 'guerre', value: 1 }
    }
  ],
  status: 'active',
  source: 'deck'
}
```

## 3) Pouvoir

```js
{
  id: 'power_001',
  name: 'Coup d’aube',
  type: 'power',
  rarity: 'rare',
  effects: [
    {
      trigger: 'play',
      action: 'draw',
      payload: { count: 2 }
    }
  ],
  status: 'active'
}
```

## 4) Objectif

```js
{
  id: 'obj_001',
  type: 'secondary',
  name: 'Périmètre fortifié',
  description: 'Total d’influence guerre >= 14',
  condition: {
    mode: 'sum-domain',
    domain: 'guerre',
    threshold: 14
  },
  attached: [],
  reward: {
    type: 'card',
    payload: { count: 1 }
  },
  effectOnTurnEnd: [
    {
      action: 'dealDamage',
      payload: { amount: 1, target: 'randomAttached' }
    }
  ],
  status: 'active'
}
```

## 5) Condition d’objectif

Le moteur peut supporter plusieurs modes :

```js
// somme globale
{ mode: 'sum-total', threshold: 18 }

// somme sur un domaine spécifique
{ mode: 'sum-domain', domain: 'science', threshold: 10 }

// minions spécifiques
{ mode: 'count-minions', threshold: 3 }

// cartes rares
{ mode: 'count-rarity', rarity: 'rare', threshold: 2 }

// total pv
{ mode: 'sum-hp', threshold: 12 }

// combinaison de conditions (AND / OR)
{ mode: 'and', rules: [ ... ] }
```

## 6) Effets supportés

Le modèle doit permettre un système d’effets découpé, sans nécessairement hardcoder chaque carte.

### Effets universels

- draw
- discard
- exhaust
- burn
- heal
- damage
- addInfluence
- reduceThreshold
- increaseThreshold
- reroll
- returnToHand
- transform
- duplicate
- shield
- skipNextTurn

### Exemple de payload

```js
{
  action: 'addInfluence',
  payload: {
    target: 'allAttached',
    domain: 'guerre',
    value: 2
  }
}
```

```js
{
  action: 'draw',
  payload: { count: 2 }
}
```

```js
{
  action: 'damage',
  payload: {
    target: 'randomAttached',
    amount: 1
  }
}
```

## 7) Logique de résolution

```js
function resolveTurn(game) {
  for (const objective of game.run.objectives) {
    if (objective.status !== 'active') continue;

    const isComplete = evaluateObjective(objective, game.run);

    if (isComplete) {
      completeObjective(objective, game);
    } else {
      applyObjectiveTurnEndEffects(objective, game);
    }
  }
}
```

## 8) Évaluation d’un objectif

```js
function evaluateObjective(objective, run) {
  const attached = objective.attached;
  const condition = objective.condition;

  switch (condition.mode) {
    case 'sum-total':
      return sumInfluence(attached) >= condition.threshold;
    case 'sum-domain':
      return sumDomain(attached, condition.domain) >= condition.threshold;
    case 'count-minions':
      return attached.filter(c => c.type === 'minion').length >= condition.threshold;
    case 'count-rarity':
      return attached.filter(c => c.rarity === condition.rarity).length >= condition.threshold;
    case 'sum-hp':
      return sumHp(attached) >= condition.threshold;
    case 'and':
      return condition.rules.every(rule => evaluateObjective({ ...objective, condition: rule }, run));
    case 'or':
      return condition.rules.some(rule => evaluateObjective({ ...objective, condition: rule }, run));
    default:
      return false;
  }
}
```

## 9) Points forts du modèle

- le système permet des cartes minions et pouvoirs
- les objectifs peuvent être très variés
- le moteur de conditions est extensible
- les effets sont séparés des données de carte
- le jeu reste facile à étendre sans casser la mécanique

## 10) Limites du modèle

- il faut encore définir le comportement exact des cartes qui affectent le deck / la pioche / la défausse
- il faut décider si certains effets s’appliquent à tous les minions ou uniquement aux minions attachés
- il faut décider si les objectifs peuvent avoir plusieurs conditions en même temps

## 11) Proposition de règle pour les cartes de prototype

Pour garder le prototype lisible, je proposerais de limiter le MVP à :

- 2 types de cartes : minion / pouvoir
- 3 domaines : guerre / science / travail
- effets principaux : draw, addInfluence, damage, heal, returnToHand
- conditions d’objectifs : sum-total, sum-domain, count-minions, count-rarity

C’est suffisament riche pour tester la mécanique sans complexifier le code.

## Cadrage confirmé pour le MVP jouable

Ce document contient aussi des idées pour des versions ultérieures. Pour l’implémentation du prototype, le modèle de run doit au minimum conserver `completedSecondaryCount` pour le niveau courant, ainsi que `status` pour distinguer une partie en cours, une victoire et une défaite. Le nombre de secondaires validés est cumulatif même si un objectif est remplacé.

La référence des règles et de l’ordre de résolution est `gameplay.md`, section 13. Le modèle cible du MVP comprend quatre secondaires actifs, deux validations requises aux niveaux 1–2 et trois au niveau 3 ; quatre zones de cartes jouables (pioche, main, objectifs, défausse) plus une zone d’épuisement temporaire. Les pouvoirs joués sont défaussés. Les effets avancés listés plus haut sont des pistes, pas des fonctions promises par le MVP.


## Règle validée le 21 octobre 2026 — pouvoirs épuisés

Les trois pouvoirs de renforcement (guerre, science, travail) portent la propriété exhaustOnUse et rejoignent la zone des cartes épuisées après usage. Ils ne sont ni défaussés ni remélangés pendant le niveau en cours. Au passage au niveau suivant, les pouvoirs épuisés redeviennent prêts et rejoignent la défausse, avec les minions récupérés. Les bonus de domaine sont remis à zéro sur tous les minions ; les blessures des survivants restent conservées. Les pouvoirs de pioche et de rappel continuent à être défaussés normalement. Cette décision prévaut sur les mentions antérieures excluant les pouvoirs épuisés du MVP.
