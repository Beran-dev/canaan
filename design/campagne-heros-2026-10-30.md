# Campagne — héros choisis et talent passif/actif

**État après développement** : les cinq directions ci-dessous sont intégrées avec des valeurs de travail dans [le contrat héros v1](campagne-heros-contrat-v1.md). [Vérifications et limites](../plans/heros-resultats-2026-10-30.md). Le reste de cette note conserve le cadrage d’origine, antérieur à l’intégration.

30 octobre 2026. Mise à jour issue de la discussion avec le porteur du projet ; à lire avant le prochain lot héros. Cette note ne modifie pas l’application. La tranche campaign.1-dev a été livrée sans héros sur demande antérieure : cette décision décrivait son périmètre, elle ne dispense pas de prévoir désormais le système ci-dessous.

## Principe retenu

Le joueur choisit son héros. C’est un membre de la caravane, pas un personnage hors plateau ni un protagoniste imposé par le récit. Il apporte des pouvoirs à la caravane **en plus de la bannière**. La bannière exprime une orientation collective ; le héros apporte un talent de conduite particulier.

**Un même talent se manifeste sous deux formes : un passif et un actif.** Leurs effets doivent être liés et lisibles. Le héros conserve PV, affectations, XP/rareté et équipements comme membre ; son statut héroïque est distinct de bronze/argent/or. La règle antérieure de zéro PV provoquant l’échec immédiat reste à intégrer dans le lot héros, avec un checkpoint standard explicitement fixé.

## Cinq directions proposées

Les noms reprennent des membres déjà rencontrés ; identifiants, caractéristiques, roster final et valeurs restent à préciser. Ne pas ajouter une seconde copie du héros au paquet s’il est déjà présent.

| Héros / talent | Passif proposé | Actif proposé |
| --- | --- | --- |
| Maïra — Partager le fardeau | Lorsqu’elle est engagée, possibilité de recevoir une blessure destinée à un compagnon de son groupe. | Répartir les prochaines blessures de son groupe entre ses participants admissibles pour éviter une concentration sur une seule personne. |
| Élem — Consolider | Renforcer les protections obtenues par Ouvrage selon un effet précis à définir. | Protéger temporairement un objectif occupé contre son prochain danger local. |
| Eshara — Prévoir la route | Révéler plus tôt des lieux à venir. | Regarder et réorganiser les prochaines cartes de pioche, sans les tirer gratuitement. |
| Hador — Ouvrir la marche | Le premier compagnon qui le rejoint sur un objectif est protégé contre une blessure d’entrée. | Donner un renfort à son groupe en contrepartie d’une blessure. |
| Tirsa — Reprendre courage | Améliorer l’XP des compagnons participant aux réussites de son groupe. | Préparer le retour d’un membre de la défausse dans une prochaine main, sans affectation immédiate. |

Ce tableau fixe des directions à éprouver, pas cinq pouvoirs entièrement spécifiés. La fréquence « un actif par région » et la préférence pour des passifs demandant l’engagement du héros ont été proposées ; elles restent des paramètres de contrat, pas des règles silencieusement acquises. Ne pas multiplier une nouvelle ressource pour les actifs sans nécessité.

## À spécifier avant implémentation

- Sélection au départ en plus de la bannière ; possibilités de changement au réessai/checkpoint et persistance de l’identité. Pas de remplacement arbitraire en cours de campagne.
- Caractéristiques et association stable membre/héros, taille du paquet, équipement et progression initiale. Distinguer talent héroïque, talent ordinaire existant et effet de promotion ; préciser leur cumul pour ne pas appliquer deux fois la même interception ou révélation.
- Pour chaque passif : portée, condition de présence (main/plateau/groupe), déclencheur, limite, bénéficiaires et rôle pendant les décisions suspendues. Tous les passifs ne sont pas réputés actifs depuis la pioche faute de précision.
- Pour chaque actif : cible, fenêtre, coût éventuel, durée, fréquence, renouvellement et état dépensé ; définir ce qui arrive à une commande invalide ou un choix annulé. Sauvegarder l’état moteur, pas un indicateur UI seulement.
- Maïra : interception facultative avec coût visible sur ses PV, jamais automatique au point de tuer le héros sans choix ; victimes admissibles sur le plateau et dans le groupe concerné. Définir la durée de la répartition et éviter l’interception récursive.
- Élem : ne pas étendre implicitement une protection locale aux vagues globales ou coûts d’entrée ; définir le bénéfice si Ouvrage supprime déjà entièrement un danger, sans fabriquer un bonus sans effet.
- Eshara : révélation limitée par la réserve réelle et la connaissance déjà acquise ; active sur pioche courte/vide sans créer ni dupliquer des cartes. Ne pas confondre connaissance légitime du héros avec triche du bot.
- Hador : définir « premier compagnon », reset et obligation d’arrivée après Hador ; préciser si la contrepartie blesse avant ou après le renfort et vérifier l’échec immédiat si elle met le héros à zéro.
- Tirsa : définir le supplément XP, le héros bénéficiaire ou non, les participants admissibles, le moment de promotion et le choix exact de récupération. Respecter renouvellement à cinq puis récupérations selon la règle applicable ; pas de réaffectation pendant la résolution.
- Zéro PV du héros : protections résolues puis échec constaté, sans soin ultérieur pour l’annuler. La famine conserve sa règle distincte et ses victimes non annoncées ; les pouvoirs ne la modifient pas par défaut.

## Évaluation

Vérifier les associations héros/bannière : synergie de spécialisation ou compensation d’une faiblesse, sans choix dominant universel. Le passif doit avoir une utilité réelle ; l’actif doit demander un choix de moment, pas devenir un bouton à presser automatiquement à chaque tour.

Comparer le héros engagé et la conservation en sécurité : ne pas résoudre ce problème en imposant une blessure hors plateau. Tous les personnages ne doivent pas être identiques sous cinq noms. Les simulations antérieures de tranche sans héros ne prouvent pas l’équilibre de cette évolution.
