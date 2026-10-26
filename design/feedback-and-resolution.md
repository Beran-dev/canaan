# Canaan — Proposition de retours visuels et résolution progressive

21 octobre 2026 — Inventaire et proposition, non implémentés.

## Constat

Le moteur émet 14 types d’événements : assign, draw, shuffle, power, exhausted, damage, pressure, secondary, reward, main, level, turn, victory et defeat. L’interface rend actuellement l’état final d’une commande immédiatement ; les sons sont séparément espacés et limités aux trois derniers événements audibles. Cela ne permet pas de suivre les conséquences sur le plateau.

Plusieurs conséquences ne possèdent pas d’événement détaillé : renforcement par minion, rappel, départ en défausse, récupération, remise à zéro des bonus, variation nette de pression et déverrouillage du principal. Les blessures indiquent la carte, mais pas ses PV avant/après ni l’objectif source. Un objectif résolu peut déjà être remplacé au moment où son événement est affiché.

## Inventaire et traitement proposé

| Effet | Retour sur le plateau | Cadence indicative |
| --- | --- | --- |
| Affectation d’un minion | Déplacement de la carte vers son objectif, arrivée du portrait, valeur et jauge actualisées | 250–350 ms |
| Pioche | Dos quittant la pile puis carte apparaissant dans la main ; compteur synchronisé | 120–180 ms par carte |
| Remélange | Défausse se rassemblant dans la pioche, compteurs actualisés | 350–450 ms |
| Activation d’un pouvoir | Carte mise en évidence, symbole du domaine, puis traitement de ses cibles | 250–350 ms avant effet |
| Renforcement | +2 et symbole du domaine au-dessus de chaque minion ; valeurs et jauges modifiées | Un groupe par objectif, 450–650 ms |
| Rappel depuis la défausse | Portrait du minion et PV visibles pendant son retour en main | 400–500 ms |
| Blessure | Objectif source souligné, portrait cible mis en évidence, −1 PV local et compteur 2 → 1 | 700–900 ms |
| Épuisement d’un minion | Afficher d’abord le passage à 0 PV, puis le portrait rejoint la pile Épuisées | 400–550 ms après blessure |
| Épuisement d’un pouvoir | Carte utilisée rejoint la pile Épuisées après la représentation de son effet | 350–450 ms |
| Pression sur le principal | Source soulignée, marque +1/+2 vers le principal, détail de pression et seuil actualisés | 500–700 ms par source |
| Disparition de pression | Marque retirée et seuil diminué ; distinguer cela d’une récompense | 400–500 ms |
| Secondaire accompli | Bordure bronze/olive, marque Accompli, minions vers la défausse, compteur de validations mis à jour | 600–850 ms par objectif |
| Remplacement d’un secondaire | Ancien lieu conservé pendant sa résolution puis remplacé dans le même emplacement | 250–350 ms |
| Récompense de pioche | Choix intégré au plateau, puis animation habituelle de pioche | Pause utilisateur puis pioche |
| Réduction du principal | −1 sur son seuil de base, ancien et nouveau seuil lisibles | 450–600 ms |
| Principal déverrouillé | Verrou s’ouvre et quota atteint est indiqué explicitement | 350–450 ms, une fois |
| Principal accompli | Jauge validée, ligne de route prolongée, défausse des affectations restantes | 700–1000 ms |
| Récupération au niveau suivant | Épuisées rejoint la défausse ; minions récupérés montrent leur retour aux PV maximum, pouvoirs redeviennent disponibles | Groupe de 600–850 ms |
| Fin des bonus de niveau | Bonus visibles retirés des domaines ; ne pas donner l’impression de soigner tous les minions | 450–600 ms, regroupé |
| Nouveau tour | Numéro de tour et phase mis à jour après les conséquences et le renouvellement de main | 250–350 ms |
| Victoire / défaite | Dernière conséquence visible, puis écran de fin dédié et actions de reprise | Pas de popup d’effet |
| Action indisponible | Explication au niveau de la carte ou du contrôle concerné | Pas de déplacement ni de consommation |

Les durées sont des points de départ à régler en situation. Les déplacements montrent un trajet court entre zones ; pas de survol spectaculaire qui masque d’autres informations.

## Langage visuel

- Blessures : grenat, sceau fissuré, valeur explicite −1 PV et nouveau total. Mouvement limité au portrait ; aucun tremblement de tout l’écran.
- Bonus : couleur et symbole du domaine, +2 explicite. Montrer les nouvelles valeurs sur le portrait ou une fiche agrandie temporaire intégrée au plateau, car les portraits affectés sont petits.
- Réussite : bronze chaud/olive, mot Accompli ou Prêt, progression chiffrée.
- Pression : lien bref entre source et principal, valeur signée, distinction entre seuil de base et modificateur.
- Épuisement : mouvement vers la pile dédiée, total qui s’incrémente ; la carte ne disparaît pas sans destination.
- Sons joués au moment du changement correspondant, pilotés par la même séquence que le visuel.

Pas de bannière flottante globale pour chaque action, pas de popup informative, pas de particules continues. Un court libellé local fait partie de l’animation de la cible. Le journal reste disponible comme historique.

## Ordre de fin de tour

1. Désactiver les actions de jeu et afficher un discret état « Résolution du tour ».
2. Montrer les secondaires résolus dans l’ordre stable des emplacements ; défausser leurs minions, incrémenter le compteur et remplacer les lieux. Aucun nouvel objectif ne subit de pression ce tour-ci.
3. Présenter les récompenses dans cet ordre, dans un bandeau intégré au plateau. Chaque choix produit son effet avant de proposer le suivant. Ne pas choisir automatiquement.
4. Mettre en évidence le quota atteint et vérifier le principal après les récompenses.
5. Si le principal est validé, montrer la transition de niveau ; ne pas jouer les pressions des secondaires de l’ancien niveau.
6. Sinon, traiter les objectifs incomplets un par un. Pour chaque blessure : source, cible, PV, puis épuisement éventuel. Montrer les contributions de pression et actualiser le seuil pour le tour suivant selon le calcul du moteur.
7. En cas de défaite, montrer l’épuisement final avant l’écran de fin. Sinon, renouveler la main et annoncer le prochain tour.

La séquence conserve l’ordre logique existant. Elle n’intercale pas le choix d’une récompense avant la résolution des autres secondaires déjà prêts. Les effets d’un même pouvoir peuvent être regroupés par objectif pour éviter une longue animation de chaque minion.

## Exemple

Protéger le camp exerce sa pression → le portrait de la Gardienne est souligné → « −1 PV » apparaît sur ce portrait → les PV passent de 1 à 0 → le portrait rejoint Épuisées → le compteur de la pile augmente → la résolution passe au prochain objectif.

La carte reste visible jusqu’à ce que le joueur ait pu lire le passage à 0. Le moteur ne relance aucun tirage aléatoire pendant l’animation.

## Choix utilisateur sans popup

Les récompenses nécessitent une interaction réelle : remplacer la fenêtre modale par un panneau dans le plateau, avec le lieu accompli et les deux choix. Le reste du plateau reste visible mais ses actions sont bloquées pendant cette attente. Le focus va aux choix ; le clavier et les lecteurs d’écran doivent comprendre l’état de résolution.

Passage de niveau : transition intégrée à la frise et au paysage. Les écrans de victoire/défaite restent des écrans de navigation. Les fenêtres de règles et de réglages ne sont pas des notifications d’effets et peuvent conserver leur rôle actuel.

## Composants à prévoir

- Événements du domaine enrichis de sources, cibles, zones et valeurs avant/après ; aucun timing ou classe CSS dans le moteur.
- Trace des étapes d’une commande et données de présentation suffisantes pour conserver les cartes/lieux retirés. Pas de déduction des effets à partir d’un simple écart entre deux états finaux.
- ResolutionDirector côté application : lecture séquentielle, état occupé, annulation au redémarrage ou changement d’écran, absence de double exécution.
- État affiché distinct de l’état final calculé : HP, piles, jauges et journal progressent avec la séquence. Afficher seulement une animation sur des chiffres déjà finaux ne suffit pas.
- Effets locaux pour blessures, bonus, pression et déplacement de cartes ; bandeau de récompense intégré ; sons déclenchés aux mêmes instants.

Le moteur reste déterministe et testable sans animations. La présentation utilise la trace calculée ; elle ne recalcule ni blessure, ni remélange, ni récompense. La commande suivante n’est possible qu’après la séquence et les choix obligatoires.

## Rythme, accessibilité et robustesse

Objectif : quelques secondes pour un tour ordinaire. Vitesse normale/rapide et commande pour terminer les animations restantes sans sauter les choix de récompense. Les effets de zone sont regroupés ; les événements ayant une conséquence différente restent distingués.

En réduction des mouvements : changements de valeurs, contour et libellé local, sans déplacements ni secousses. Si la cible est hors du défilement du plateau, l’amener dans la zone visible ; éviter les va-et-vient excessifs. Préserver le focus et annoncer les conséquences significatives dans une région accessible sans lire toutes les étapes décoratives.

Aucune animation ancienne ne doit toucher une partie redémarrée. Aucune action de jeu ne peut s’insérer entre une blessure et son épuisement. Une option rapide termine la trace, jamais le calcul des règles.

## Ordre d’implémentation recommandé

1. Trace structurée, séquenceur et blessures/épuisement. Valider le cas 2 → 1 et le cas 1 → 0 → Épuisées, y compris sur plusieurs objectifs.
2. Résolution des secondaires et bandeau de récompense ; principal et pression.
3. Pouvoirs, déplacements de cartes, remélange et transitions de niveau.
4. Réglage des durées, synchronisation sonore, vitesse rapide et réduction des mouvements.

Critères de validation : lire quelle source a touché quel minion, constater la valeur avant/après, distinguer les effets successifs, conserver les 17 cartes, retrouver exactement l’état final du moteur, et empêcher toute double récompense ou action pendant une résolution. Les règles actuelles ne sont pas modifiées.

## Mise en œuvre

La proposition est maintenant intégrée dans app/. Les événements du moteur portent des snapshots intermédiaires détachés. ResolutionDirector assure l’ordre, le passage rapide et l’annulation ; EffectsView porte les mouvements, les annotations locales et les changements de valeurs. Récompenses et passage de niveau sont affichés dans le plateau ; les fins de partie utilisent un écran dédié.

Validation : blessures non fatales et fatales observées, 0 PV affiché avant épuisement, renforts par objectif puis blessure et pression distincts, boutons de jeu bloqués pendant la lecture, choix de récompense conservés après passage rapide, parcours complet des trois niveaux jusqu’à victoire, redémarrage pendant la résolution et contrôle mobile sans débordement du bandeau. Les règles n’ont pas changé.


### Récompenses — règle validée
Une seule réussite dans le tour : +1 carte automatique, signalée par un panneau flottant. Plusieurs réussites : fenêtre modale présentant les choix +1 carte ou principal −1, un objectif à la fois avec progression. Le dernier choix de cette série reste manuel. Les animations de chaque récompense se jouent entre les choix.
