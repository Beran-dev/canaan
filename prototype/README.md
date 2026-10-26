# Canaan — MVP jouable

## Lancer

- Ouvrir `prototype/index.html` dans un navigateur moderne.
- Ou lancer un serveur local depuis la racine du projet :

```bash
python -m http.server 8000
```

Puis ouvrir `http://localhost:8000/prototype/`.

## Contrôles

- Glisser un minion de la main vers un objectif.
- Au clavier, tabuler jusqu’à un minion, appuyer sur Entrée pour le sélectionner, puis appuyer sur 1 à 5 pour le placer sur l’objectif correspondant.
- Cliquer sur un pouvoir dans la main pour l’activer.
- Au clavier, tabuler jusqu’à un pouvoir et appuyer sur Entrée ou Espace pour l’activer ; les flèches gauche et droite déplacent aussi la sélection, et Entrée active un pouvoir sélectionné.
- Cliquer sur **Fin du tour** pour résoudre les objectifs ; la main est ensuite complétée jusqu’à cinq cartes.
- Quand la pioche est vide, la défausse est mélangée pour former une nouvelle pioche.

Les objectifs secondaires validés donnent leur récompense et sont remplacés. Le principal se débloque après le nombre requis de secondaires validés. Une partie comprend trois niveaux.

À chaque secondaire validé, choisissez entre piocher une carte ou réduire de 1 le seuil de l’objectif principal. L’écran d’accueil présente les règles essentielles ; le bouton **Règles** permet de les retrouver pendant la partie.

Les actions de jeu affichent aussi un retour animé et un son synthétisé : pioche, pouvoir, récompense, blessure, pression, épuisement et résolution d’objectif. Survolez une carte ou un objectif pour afficher sa règle complète. Le son peut dépendre de l’autorisation audio du navigateur et s’active à la première interaction.

Une défaite survient quand aucun minion vivant ne reste disponible pendant que l’objectif principal est encore actif. La victoire et la défaite proposent de recommencer.

Les pouvoirs de renforcement sont épuisés après usage : ils sortent du cycle de pioche jusqu’au prochain niveau, où ils sont récupérés dans la défausse. Leurs bonus persistent pendant le niveau puis disparaissent au suivant. Le compteur « Épuisées » inclut les minions et les pouvoirs.

## Serveur local Node.js

Depuis E:\Workspace\Canaan, lancer `node work/serve-canaan.cjs`, puis ouvrir http://localhost:8000/prototype/. Le serveur écoute uniquement sur 127.0.0.1, sert le dossier prototype et désactive le cache pour les vérifications visuelles. Arrêter avec Ctrl+C dans le terminal du serveur.

Validation navigateur du 21 octobre 2026 : page et ressources HTTP 200 ; affectation clavier, pouvoir de pioche, passage de tour, règles et épuisement d’un renforcement vérifiés. Layout vérifié à la taille courante, 1440×900 et 390×844. La main reste dans la fenêtre sur écran de bureau avec plateau défilant ; disposition verticale sur mobile. Aucune erreur console relevée pendant ce parcours. Ce parcours ne constitue pas une validation complète des trois niveaux dans le navigateur.
