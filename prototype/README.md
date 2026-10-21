# Prototype jouable — Canaan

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

Une défaite survient quand aucun minion vivant ne reste disponible pendant que l’objectif principal est encore actif. La victoire et la défaite proposent de recommencer.
