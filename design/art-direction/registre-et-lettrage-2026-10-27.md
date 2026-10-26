# Lettrage ancien et registre gravé

Intégré au web le 27 octobre 2026.

Les noms d’objectifs, de cartes, de régions et les titres utilisent désormais **IM Fell English**, avec ses traits irréguliers de caractères anciens. La police reste un vrai texte sélectionnable, avec accents français ; les petites règles et les nombres conservent leur police de lecture. Le logo CANAAN reste en Cinzel bronze et sel.

Police originale non modifiée, disponible hors ligne. [Métadonnées officielles Google Fonts](https://github.com/google/fonts/blob/main/ofl/imfellenglish/METADATA.pb). Licence OFL jointe et empreintes dans app/public/assets/fonts/SOURCES.json. Aucun service de polices à l’exécution.

Les quatre piles reçoivent chacune un dessin SVG local : tablette/réserve, tablette inclinée/défausse, arche/repos, stèle/pertes. Cadres bronze patiné et symboles de la même famille que les icônes du jeu. Dessins vectoriels écrits pour le projet, sans génération bitmap ; formes et quantités restent lisibles en petit. En mode téléphone, les libellés sont remplacés par symbole et nombre, avec noms accessibles conservés. Le commandement a son propre cadre hexagonal bronze, sans runes bleues pour ne pas lui attribuer un effet spécial.

Les sceaux de récompenses affichent un pictogramme SVG et leur quantité. L’illustration détaillée reste dans l’infobulle au survol, focus ou toucher. Les récompenses elles-mêmes ne changent pas.

Contrôle : scripts/engraved-ledger-smoke.cjs sur serveur/profil isolés, formats 1103/1001/914/390 px. Police réelle confirmée via les fontes rendues du navigateur, quatre symboles présents, cadre hexagonal, absence de miniatures dans les sceaux et présence de l’illustration dans l’infobulle ; quatre listes ouvertes/fermées sur téléphone. Captures inspectées, zéro erreur JS/HTTP. Deux tests reward-icons réussis. Pas de simulation ni de reconstruction du ZIP 0.3.4.
