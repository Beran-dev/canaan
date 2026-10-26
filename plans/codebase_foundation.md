# Fondation de la nouvelle application — 21 octobre 2026

## Livré

- Application autonome dans app/, sans import, chargement de ressource ou variable globale du prototype.
- Architecture en couches : contenu, domaine, application, composants UI et infrastructure.
- Commandes immuables et phases explicites, RNG déterministe, événements structurés, file de récompenses.
- Trois étapes jouables, pouvoirs et blessures, épuisement, récupération, victoire, défaite et redémarrage.
- DA « Le bronze et le sel » : paysage de production et atlas de six portraits, interface construite en HTML/CSS/SVG.
- Musique de menu validée copiée dans la nouvelle application, volumes séparés, coupure persistante et effets simples.
- Interface clavier, affectation par sélection/clic et glisser-déposer ; progression chiffrée et prévisualisation.
- Serveur de développement autonome, guide de lancement et architecture documentée.

## Validation

- 20 tests Node passent : 18 scénarios fonctionnels et 2 contrôles de frontières architecturales.
- 39 modules contrôlés syntaxiquement, ressources principales présentes.
- 200 simulations déterministes du nouveau moteur atteignent la victoire sans perte ni duplication de cartes ; moyennes de 10 à 10,21 tours selon la politique de récompense.
- Parcours navigateur complet de trois niveaux jusqu’à victoire, puis redémarrage.
- Affectation clavier et souris, prévisualisation, pouvoir épuisé, inspection des cartes/zones, règles et réglages audio exercés.
- Vérification des layouts à 1440×900, 1366×768 et 390×844 : pas de débordement horizontal de page ni de contenu de carte coupé dans les vues vérifiées. Défilement du plateau et de la main prévu lorsque nécessaire.
- Pas d’erreur console relevée pendant le parcours testé.

La défaite est couverte par tests du moteur ; une partie dédiée de défaite dans le navigateur n’a pas encore été effectuée. Les tests ne constituent pas une session de nouveaux joueurs.

## À poursuivre

1. Illustrations propres aux 12 minions, 5 pouvoirs et 6 modèles de secondaires ; paysages des étapes 2 et 3. Les six portraits et le paysage commun sont provisoirement réutilisés.
2. Décision utilisateur sur les situations bloquées par dispersion. Aucun changement à cette règle n’a été introduit.
3. Vérification du drag-and-drop sur appareil tactile ; la sélection suivie d’une affectation reste l’alternative.
4. Qualité sonore des effets et tests d’écoute ; aucune nouvelle ambiance musicale de partie n’est imposée.
5. Partie navigateur de défaite, tests avec nouveaux joueurs, puis équilibrage et version distribuable.

Le plan mvp_assets_plan.md reste la feuille de route. Cette livraison établit une fondation et une première version jouable ; elle ne déclare pas l’intégralité du MVP terminée.
