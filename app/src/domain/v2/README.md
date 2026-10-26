# Moteur v2 — architecture et extension

Statut : fondation exécutable sans interface. Le jeu affiché utilise encore le moteur historique. Entrée publique : `index.js`, export `createEngine`.

## Frontières

- engine.js : transactions, assemblage des registres, exécution bornée de la file, événements et rejeu.
- commands.js : intentions du joueur et validations ; aucune commande de repli.
- conditions.js : prédicats composables ; un nouveau type n’exige pas un nouveau switch dans le tour.
- effects/cards.js : mouvements, pioche, rappel, blessures, soins et modificateurs ciblés.
- effects/survival.js : vivres, famine et défaite ; famine indépendante du système de blessure.
- effects/turn.js : pipeline de tour, réussite, remplacement fini, principal et démarrage suivant.
- effects/decisions.js : suspension/reprise d’un vrai choix.
- modifiers.js : lecture des valeurs et expiration par durée ; usages limités par tour/région/voyage.
- zones.js : appartenance exclusive des cartes et accès aux réserves.
- ../../content/v2/foundation.js : contenu court de référence, provisoire, pas la collection complète de huit rencontres.

Aucune importation d’UI, stockage, réseau ou audio. L’interface soumettra des commandes et lira les événements ; elle ne choisira pas une récompense à la place du domaine.

## Contrat public

```js
const engine = createEngine();
const state = engine.createRun({ seed: 42 });
const result = engine.dispatch(state, { type: "END_TURN" });
// { state, events, error }; commande invalide : état original et aucun événement.
const restored = JSON.parse(JSON.stringify(result.state));
```

Le contenu est copié à l’assemblage. Une commande travaille sur une copie ; elle est annulée entièrement si une règle de validation échoue. Les erreurs de programmation ne sont pas masquées comme une action invalide.

Les états et décisions sont des données. Les handlers restent du code de confiance, installé dans l’engine, jamais sauvegardé dans la partie. La graine et le compteur d’identifiants vivent dans l’état. Aucun temps réel ou hasard système dans le domaine.

`replay(initialState, commands)` reproduit le même résultat pour le même assemblage de contenu/règles. `rulesetId` identifie l’assemblage ; toute évolution incompatible du contenu ou des handlers doit changer cet identifiant. Ce n’est pas encore une migration de sauvegardes ni un protocole réseau.

## Ajouter une mécanique

```js
const engine = createEngine({
  rulesetId: "canaan.v2.test-batisseurs.1",
  extensions: {
    commands: {
      PREPARER(ctx) {
        ctx.prepend([{ type: "gain-supplies", amount: 1 }]);
      },
    },
    conditions: {
      "supplies-at-least": (state, objective, condition) =>
        state.resources.supplies >= condition.amount,
    },
    effects: {
      "noter-alliance"(ctx, effect) {
        ctx.state.region.preparations.push(effect.tag);
        ctx.emit("alliance-acquise", { tag: effect.tag });
      },
    },
    rules: [
      {
        id: "ravitaillement-apres-succes",
        on: "objective-completed",
        limit: { scope: "region", max: 1 },
        effects: [{ type: "gain-supplies", amount: 1 }],
      },
    ],
  },
});
```

Cet exemple illustre les points d’extension ; ce n’est pas un pouvoir équilibré à exposer au joueur. Aucun handler intégré ne peut être écrasé silencieusement : un nom dupliqué est rejeté. Les noms inconnus dans les effets/conditions signalent une erreur de contenu. Les commandes inconnues restent des refus utilisateur.

Les règles peuvent utiliser `when(state, event)` pour filtrer un déclenchement. Le filtre reçoit des copies et ne doit pas produire d’effet. Les effets déclenchés reçoivent `sourceEvent`. Ils sont ordonnés selon la déclaration des règles. `prepend` les place avant la suite de la résolution : l’ordre doit être choisi explicitement dans un handler composite.

Une réaction répétable doit avoir une limite. Le budget de résolution protège aussi contre les cycles : il reste commun aux reprises d’une même décision, pour qu’une suite de choix ne puisse contourner le plafond. Ce budget est un garde-fou, pas une manière de concevoir une boucle légale.

## Traces et présentation

Chaque événement expose le snapshot après son effet. Les journaux ne contiennent pas de snapshots. L’interface peut rejouer la présentation sans recalculer les règles. Une décision suspend la file d’effets ; une commande portant l’identifiant exact et une option légale reprend la file. Aucun temporisateur ne valide un choix.

La famine n’expose aucune API de prévision : les événements de pertes n’apparaissent que pendant sa résolution. Elle brûle 1/2/4… en parcourant pioche, défausse, épuisés, main puis objectifs, avec retrait de l’équipement et des modificateurs du membre. Un tour nourri ne remet jamais le compteur à zéro.

## Ce qui est volontairement différé

- Intégration dans le store et l’interface, catalogue complet, tenue et échéances, talents/bannières du jeu, équipement jouable et génération de route.
- Passage à une nouvelle région, récupération et remise à zéro de famine : état et durées préparés, transition pas encore implémentée.
- Défaite par blocage stratégique : la fondation détecte disparition et épuisement, mais ne prétend pas prouver la solvabilité des mécaniques extensibles. Aucun faux game over heuristique ajouté.
- Migrations, validation exhaustive des catalogues, sauvegarde disque, budgets de traces en production et serveur autoritaire.

La région de référence se termine par `region-complete`, pas par une fausse victoire de voyage. Cette limite empêche de confondre une fondation testée et la tranche L4 complète.

## Vérification

Tests dans app/tests/v2 : atomicité, déterminisme, conservation des cartes, famine, équipement brûlé, commandes irréversibles, coûts, ordre du tour, décisions sérialisables, extension sans modifier le noyau, limites et rejeu.

Avant un nouvel effet : écrire un scénario observable, choisir ses cibles et sa durée, vérifier les transitions de zones, ajouter le handler et son contenu, puis adapter la présentation séparément.

Une commande d’extension peut aussi déclarer `{ phases: ["region-complete"], execute(ctx, command) { /* ... */ } }`. Cela permet d’ajouter camp, carte du trajet et autres phases sans réécrire le dispatcher. La forme fonction simple reste limitée à la préparation (`playing`). Les commandes intégrées ne peuvent pas être réenregistrées avec des phases plus permissives.


## Évolution : première région raccordée

La route /?engine=v2 utilise désormais application/v2/createRegionEngine.js, avec le catalogue complet salt-region et ses extensions domain/v2/region/. La racine conserve le jeu précédent. Les limitations précédentes décrivent la fondation seule : rencontres composées, tenue, échéances, talents, bannières, équipements et présentation sont maintenant exercés dans cette région. Sauvegarde disque, transitions régionales et solveur générique restent différés. Voir plans/region_v2_livraison.md pour la portée exacte et les résultats.

## Voyage raccordé

La route v2 utilise désormais JourneySession et les extensions region/journey.js pour trois étapes avec embranchement et camp. Les limites ci-dessus sur les transitions et la sauvegarde décrivent l’ancienne région pilote. Le solveur reste conservateur ; le graphe actuel est scénarisé, pas généré. Voir plans/region_v2_livraison.md.
