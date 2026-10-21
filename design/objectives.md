# Objectifs

Ce document décrit le modèle des objectifs et des effets associés, dans le même esprit que les cartes : simple à lire, facile à étendre, et directement utilisable par le prototype.

## 1) Rôle d’un objectif

Un objectif est une cible de jeu qui impose une condition à remplir en attachant des minions. Son rôle est de générer la tension du tour :

- un objectif peut être complété pour avancer dans la partie,
- le joueur reçoit une récompense s’il le remplit,
- s’il reste non complété, il applique un effet négatif au tour suivant.

Un objectif a donc deux faces :

- la logique de progression,
- la logique de pression/risk.

## 2) Structure de données

```js
{
  id: 'sec_01',
  type: 'secondary',
  title: 'Contrôle du champ',
  condition: {
    mode: 'sum-domain',
    domain: 'guerre',
    threshold: 7
  },
  attached: [],
  status: 'active',
  reward: {
    type: 'draw',
    count: 1,
    label: '+1 carte'
  },
  effect: {
    type: 'wound-random',
    amount: 1,
    label: '1 blessure aléatoire'
  },
  meta: {
    desc: 'Objectif secondaire'
  }
}
```

## 3) Propriétés principales

### type
- `main` : objectif principal, doit être complété pour finir le niveau.
- `secondary` : objectif secondaire, peut être complété pour débloquer le principal.

### condition
Définit la cible de validation.

Exemples :

```js
{ mode: 'sum-domain', domain: 'guerre', threshold: 7 }
{ mode: 'sum-total', threshold: 12 }
{ mode: 'count-minions', threshold: 4 }
{ mode: 'sum-hp', threshold: 10 }
```

### attached
Tableau des minions affectés à cet objectif.

### reward
Récompense octroyée quand l’objectif est terminé.

Types supportés aujourd’hui :

```js
{ type: 'draw', count: 1, label: '+1 carte' }
{ type: 'heal', amount: 1, label: '+1 PV' }
{ type: 'domain', domain: 'science', amount: 1, label: '+1 science' }
```

### effect
Effet appliqué tant que l’objectif reste inachevé, généralement à la fin du tour.

Types supportés aujourd’hui :

```js
{ type: 'wound-random', amount: 1, label: '1 blessure aléatoire' }
{ type: 'main-threshold', amount: 1, label: '+1 difficulté principale' }
{ type: 'draw', amount: 1, label: '+1 carte' }
```

## 4) Évaluation d’un objectif

Le moteur calcule la valeur actuelle selon la condition.

```js
function objectiveProgressValue(objective) {
  const cards = objective.attached || [];

  if (!objective.condition) return 0;

  if (objective.condition.mode === 'sum-domain') {
    return cards.reduce((sum, card) => sum + ((card && card.domains && card.domains[objective.condition.domain]) || 0), 0);
  }

  if (objective.condition.mode === 'sum-total') {
    return cards.reduce((sum, card) => sum + (card && card.domains ? Object.values(card.domains).reduce((innerSum, value) => innerSum + (Number(value) || 0), 0) : 0), 0);
  }

  if (objective.condition.mode === 'count-minions') {
    return cards.filter((card) => card.type === 'minion').length;
  }

  if (objective.condition.mode === 'sum-hp') {
    return cards.reduce((sum, card) => sum + (Number(card && card.hp) || 0), 0);
  }

  return 0;
}
```

L’objectif est complété si :

```js
const currentValue = objectiveProgressValue(objective);
const threshold = objective.condition.threshold;
return currentValue >= threshold;
```

## 5) Règle de progression du niveau

Le principal n’est complétable que si un nombre suffisant de secondaires sont validés.

```js
const completedSecondaries = state.objectives.filter(
  (objective) => objective.type === 'secondary' && objective.status === 'completed'
).length;

if (completedSecondaries >= objective.requiredSecondaryCount) {
  // le principal peut être complété
}
```

C’est la règle qui crée une vraie progression en boucle :

- résoudre des objectifs intermédiaires,
- financer la montée en difficulté,
- ouvrir le chemin vers l’objectif principal.

## 6) Effets de fin de tour sur objectif non résolu

Les objectifs restants actifs appliquent un effet quand le tour passe.

### Exemples de effets actuellement utilisés

#### Blessure aléatoire

```js
{
  type: 'wound-random',
  amount: 1,
  label: '1 blessure aléatoire'
}
```

Comportement :
- choisit un minion attaché aléatoirement,
- lui retire 1 PV,
- si PV <= 0, il est épuisé et retiré de la base.

#### Augmentation de difficulté principale

```js
{
  type: 'main-threshold',
  amount: 1,
  label: '+1 difficulté principale'
}
```

Comportement :
- la condition du principal gagne +1 seuil,
- ou le seuil est augmenté selon le niveau.

#### Pioche

```js
{
  type: 'draw',
  amount: 1,
  label: '+1 carte'
}
```

Comportement :
- le joueur pioche 1 carte au moment de résolution.

## 7) Indicateur de polarité

Chaque effet a une polarité visuelle pour aider le joueur à comprendre si c’est un avantage ou un inconvénient.

```js
const positiveEffects = ['draw', 'heal', 'bonus'];
const negativeEffects = ['wound-random', 'main-threshold', 'damage'];
```

Le rendu visuel peut alors être :

- positif : vert, symbole +
- négatif : rouge, symbole −
- neutre : bleu, symbole •

## 8) Idée de futur étendu

Le modèle est prêt pour traiter des effets plus complexes, sans changer la structure d’interface :

- `dealDamage` sur un minion aléatoire
- `reroll` sur la pioche
- `reduceThreshold` sur un objectif spécifique
- `shield` sur minion attaché
- `discard` ou `burn` sur cartes de la main
- `transform` pour passer d’un objectif à une autre condition

## 9) Direction actuelle du prototype

Le prototype actuel privilégie une règle très simple :

- les objectifs secondaires donnent un gain direct,
- ils imposent aussi un malus si non résolus,
- le principal ne peut être complété qu’après un minimum de secondaires validés,
- les effets sont lisibles et ne demandent pas de lecture technique pour être compris.

C’est un bon MVP car il présente :

- la pression des objectifs,
- le choix de placement des minions,
- l’aléa de la pioche,
- le rythme de progression niveau par niveau.

## Règles confirmées pour le prototype jouable

Les exemples et suggestions des sections précédentes ne sont pas tous des règles déjà implémentées. Pour le MVP, appliquer les règles de `gameplay.md`, section 13 : évaluer les secondaires en premier à la fin du tour, conserver leur nombre de validations même après remplacement, évaluer ensuite le principal, puis appliquer une fois la pression des secondaires actifs non résolus. Un objectif résolu ne répète ni récompense ni effet ; les objectifs remplacés n’agissent qu’au tour suivant.

Le plateau comporte un principal et quatre secondaires actifs. Les validations requises pour débloquer le principal sont de deux aux niveaux 1 et 2, puis trois au niveau 3. La récompense d’un secondaire est normalement une carte piochée ; « Étude du camp » réduit le seuil principal de 1. Les effets des secondaires encore incomplets sont négatifs ou absents. La pioche n’est jamais un effet récurrent d’objectif non résolu.

Pour le prototype jouable, un secondaire ne met sa pression en jeu que s’il contient au moins un minion et reste incomplet. Les pressions sur le principal s’additionnent entre objectifs, mais pas tour après tour : elles définissent le seuil effectif du tour suivant et disparaissent lorsque leur source est validée ou remplacée. La réduction obtenue avec « Étude du camp » modifie le seuil de base.
