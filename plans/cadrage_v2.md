# Canaan — Cadrage de la première tranche v2

Date : 24 octobre 2026. Statut : cadrage fonctionnel clos pour la première tranche, après décisions du porteur du projet. Valeurs numériques initiales ajustables pendant les essais. Aucune implémentation v2 réalisée par ce document.

## Périmètre

Expédition solo, une région représentative, sans campagne, réseau ni déblocages persistants. Cette tranche valide la boucle ; sa durée n’est pas celle du voyage complet de 20–30 minutes. Le trajet complet viendra après validation humaine de cette région.

Conserver le paquet de départ de 12 membres et 5 pouvoirs pour comparer les résultats. Les trois renforcements deviennent ciblés sur un objectif, persistent pour la région et s’épuisent ; ils ne renforcent plus toute la caravane. Les paramètres exacts seront ajustables sans modifier le moteur.

## Décisions closes

1. Famine automatique, sans avertissement préalable ni révélation des victimes. Garder les vivres visibles et les règles consultables ; montrer les pertes seulement pendant leur résolution.
2. Suite de pertes 1/2/4/8… persistante pendant toute la région. Un repas payé suspend la famine, mais ne remet pas la suite à zéro. Réinitialisation uniquement à l’entrée de la région suivante.
3. Aucun repli. Affectations toujours irréversibles. Pas de pouvoir de déplacement sur le plateau dans cette tranche.
4. Ordre opérationnel conservé : pioche → défausse → épuisés → main → engagés ; membres uniquement, dans l’ordre courant des zones et du plateau ; équipement perdu avec le porteur. L’absence d’annonce ne signifie pas ajout d’un tirage aléatoire.

Ces décisions priment sur les recommandations antérieures. Aucun besoin de trancher maintenant les pertes de personnages de campagne ou les égalités multijoueurs.

## Valeurs de départ proposées pour les essais

- Vivres : 9, maximum 12 ; consommation 1 lors de chaque fin de tour sans départ victorieux.
- Commandement : 2 au début du tour, non stockable ; pouvoir ordinaire 1 ; sauvetage puissant 2 ; affectation gratuite.
- Main : compléter à 5 au début du tour ; les cartes supplémentaires sont conservées, sans défausse forcée pour cette tranche. Le commandement borne les effets de pioche.
- Élan : deux réussites ou plus donnent +1 commandement au prochain tour, une fois, plafond 3 ; perdu au départ de région.
- Transition future : +3 vivres dans la limite du plafond ; retour des épuisés à 1 PV et 4 soins à répartir. Ces dernières valeurs n’ont pas besoin d’être codées pour une tranche à une région.

Valeurs d’équilibrage, pas résultats acquis. Une modification documentée de ces chiffres n’exige pas de redéfinir les principes ; un changement de mécanique oui.

## Contrat de tour

Début et pioche → préparation libre → engagement de fin de tour, sans confirmation supplémentaire → réussites secondaires → récompenses/décisions → vérification du principal → menaces restantes → nourriture/famine → vérification de défaite → prochain tour.

Le jeu gèle les secondaires éligibles à l’ouverture de la résolution. Les effets ne provoquent pas une nouvelle vague de succès secondaires pendant la même fin de tour. Le principal est vérifié après les récompenses, et peut profiter de leurs préparatifs. Aucun nouvel objectif ne frappe au tour de son apparition. Si le principal réussit, pas de menaces ni de consommation pour ce tour.

Le joueur peut ordonner les réussites lorsqu’un choix influe sur le résultat ; sinon ordre stable du plateau. Une récompense sans alternative se résout automatiquement. Le moteur attend une commande lorsque le bénéficiaire ou le gain nécessite un choix. L’interface ne décide pas les règles.

Les compteurs de tenue progressent une fois par fin de tour lorsque la condition est satisfaite ; ils retombent à zéro si elle ne l’est plus. Une expiration de bonus d’opportunité ne supprime pas sa récompense de base. Aucune chance de blessure cachée.

## Région d’essai : huit rencontres finies

Le principal exige deux préparatifs différents parmi Passage, Ouvrage et Itinéraire, puis Influence 12 sur le principal. Une seule occurrence par rencontre et par région ; les préparatifs sont des marqueurs, pas des cartes.

| Rencontre | Condition initiale proposée | Gain | Menace |
|---|---|---|---|
| Grenier | Travail 6 | 3 vivres | Aucune |
| Passage des pillards | Guerre 7 | Passage + équipement Guerre | 1 blessure au membre le plus robuste du lieu s’il reste incomplet |
| Pont | Travail 4 ET Science 3 | Ouvrage + 1 vivre | 1 blessure au deuxième tour d’occupation, puis une par tour |
| Stèles | Science 6, sans plafond de participants | Itinéraire + repérer 2 cartes | Seuil +1 après deux tours occupés, plafond +2 |
| Carrière | Travail 4 tenu pendant 2 tours | Ouvrage + équipement Travail | 1 blessure après la première tenue |
| Escorte | 3 membres et PV cumulés 7 | Passage + 2 soins | Aucune ; coût d’immobilisation |
| Source | Influence 8 | 2 vivres ; +1 si réussite avant le début du tour 3 | Le bonus expire, le lieu reste |
| Autel | Science 5 OU paiement de 2 vivres | Itinéraire + une protection | Aucune |

Les quatre premières sont visibles au départ. Les suivantes remplissent les places libérées dans un ordre déterministe. Pas de réapparition après épuisement de la réserve. Ce tirage fixe sert de référence, avant toute génération procédurale. L’autel par paiement est une action explicite et ne prélève jamais automatiquement des vivres à la fin du tour.

Les cibles de blessure utilisent une politique déterministe affichée ; départage et sélection doivent être fixés dans la définition de la rencontre. Une protection absorbe une blessure, puis disparaît ; elle ne bloque pas la famine.

## Petite collection de synergies

Trois talents au plus : une Gardienne qui intercepte une blessure sur son lieu ; une Archiviste qui prépare une pioche après réussite Science ; un Artisan spécialisé dans les ouvrages. Toutes les productions et récupérations sont limitées à une fois par tour ou région selon leur définition.

Deux bannières à comparer dans des départs séparés : ravitaillement après première réussite Travail de la région ; protection de la première blessure sur un lieu Science à chaque tour. Un seul effet global actif dans la première tranche. Trois bannières simultanées et construction complète du paquet sont reportées au voyage entier.

Équipement unique par membre : +1 Guerre ou +1 Travail, durée voyage, remplacement sans duplication ni remboursement. L’équipement est perdu avec son porteur brûlé. Pas de rareté ni marché généraliste nécessaires pour ce premier jalon.

## Définitions et garanties

- Brûlé : retiré du voyage, jamais récupérable par soin ou rappel ordinaire.
- Épuisé : indisponible pour la région sauf récupération explicitement prévue.
- Aucun membre libre ne signifie pas à lui seul blocage : vérifier réussites, pouvoirs, cartes futures et voies alternatives.
- Une décision obligatoire suspend la résolution ; elle n’est ni sautée ni choisie par une animation.
- Le détecteur ne prononce pas une défaite sur une seule estimation pessimiste.
- Pioche, famine et prévisions ne modifient pas clandestinement l’état ou la graine.
- La variante de sélection des victimes doit traiter tous les membres du voyage, y compris les épuisés ; aucune zone ne doit rendre une carte invulnérable à la faim.

## Scénarios d’acceptation à écrire avant le code

1. Payer le dernier vivre laisse zéro réserve, sans famine sur cette consommation.
2. Trois consommations impossibles brûlent successivement 1, 2 et 4 membres tant qu’il en reste assez.
3. Les pouvoirs ne sont pas brûlés ; une réserve insuffisante entraîne la poursuite vers la suivante.
4. Un ou plusieurs repas payés ne remettent pas la suite à zéro ; seule la nouvelle région le fait.
5. Une réussite du principal évite les menaces et la consommation de ce tour.
6. Deux succès secondaires donnent un seul élan, sans vague de réussites récursive.
7. Un soin ou une protection ciblée attend un vrai choix ; un gain de vivres univoque ne l’exige pas.
8. Une perte d’un membre engagé met immédiatement à jour ses conditions et peut provoquer un blocage réel.
9. Une tentative de repli/réaffectation est refusée sans mutation ; aucune interface de repli n’est exposée.
10. Un objectif prêt, une pioche utile ou une récupération possible empêche un faux game over.
11. Un lieu apparu pendant la résolution ne menace pas ce tour.
12. Quitter/recommencer pendant une animation ne reporte ni gain ni perte sur la nouvelle partie.

## Référence technique avant refonte

24 octobre : 49 modules contrôlés ; 40 tests existants réussis. Le dépôt contient de nombreuses modifications et fichiers non suivis, dont app/. Ne pas assimiler le HEAD actuel à une sauvegarde complète. Aucun reset, nettoyage ni commit global n’a été effectué pendant le cadrage. Un instantané récupérable doit précéder les mutations de L1.

Le prototype reste séparé. Les comportements de la v2 seront développés dans app/ ; la documentation distingue expressément règles futures et fonctions présentes.

## Clôture et suite

Les trois réponses sont intégrées, les règles et le plan synchronisés. Instantané récupérable enregistré et vérifié : Canaan-avant-implementation-v2-20261024.zip, dans les livrables du chat. Il inclut les fichiers non suivis et exclut l’historique .git ; les fichiers du projet sont préservés sans reset ni commit global. Ne pas attendre les règles de campagne ou les départages multijoueurs pour commencer le solo.

Scénario 13 : aucun panneau d’alerte ni victime révélée avant validation de fin de tour ; les pertes apparaissent uniquement à leur résolution.

### Valeurs révisées après simulations

Les valeurs du présent document sont la référence initiale. La passe du 24 octobre est décrite dans design/regles-v2.md : 7 vivres, principal 16, renforcements +1, Grenier Travail 5 / +4 vivres, Pont Travail 6 + Science 4, Stèles Science 7, bonus Source avant le tour 6. Les principes validés restent inchangés. Catalogue à trois caravanes disponible.
