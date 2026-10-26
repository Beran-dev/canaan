# Contrat du moteur

Le moteur ne dépend ni du DOM, ni de l’audio, ni du serveur. createRun(seed) construit une partie. dispatch(state, command) retourne {state, events, error} sans modifier l’état fourni.

Phases : playing → rewards → playing / between-levels / won / lost. Les commandes de jeu sont rejetées hors de leur phase autorisée. Le RNG est conservé dans l’état pour permettre les simulations déterministes.

Les zones de cartes contiennent des instances uniques. Les bonus survivent à la défausse, sont remis à zéro au prochain niveau, et seuls les minions épuisés sont soignés. Les remplacements de secondaires ne subissent pas de pression pendant leur tour de création. La défaite reste la règle validée : aucun minion vivant utilisable. Aucun rappel ou abandon automatique n’a été ajouté.
