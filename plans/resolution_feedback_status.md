# Résolution progressive — état de livraison

Implémentation dans app/, sans modification du prototype historique ni des règles de gameplay.

- Trace ordonnée du moteur avec états intermédiaires, sources, cibles et valeurs avant/après. Journal sans snapshots récursifs.
- État affiché séparé de l’état final du moteur ; synchronisation garantie à la fin de la lecture.
- Blessure puis épuisement, renforcement par objectif, pression et modification du seuil, validation et remplacement des lieux, récompenses, mouvements de cartes, récupération et fin des bonus.
- Sons synchronisés au commit visuel ; sons des étapes sautées supprimés.
- Actions bloquées pendant la lecture, vitesse ×1/×2 et fin rapide sans choix automatique.
- Bandeau de récompense et transition intégrés, écrans de fin dédiés ; les fenêtres manuelles de règles, inspection et réglages sont conservées.
- Annulation sur changement d’écran/redémarrage, suppression des copies visuelles et protection contre les callbacks d’une partie précédente.
- Mouvements réduits selon la préférence système ; annonces accessibles des effets significatifs.

## Vérifications

30 tests automatiques passent, couvrant les règles, les snapshots, l’ordre des effets, l’épuisement, l’isolation des états, l’annulation, les générations concurrentes, le passage rapide et les frontières architecturales. Les 200 simulations du moteur conservent les résultats précédents : 200 victoires tactiques, sans carte perdue/dupliquée, moyenne de 10 à 10,21 tours selon le choix de récompense.

Dans le navigateur : blessure 2 → 1, puis blessure 1 → 0 avec portrait encore présent et pile d’épuisement inchangée, puis retrait et compteur d’épuisées incrémenté ; renforts sur plusieurs objectifs ; blessure suivie de pression avec une seule annotation locale à la fois ; boutons de jeu désactivés ; récompenses sans dialogue ; parcours complet jusqu’à la victoire avec passage rapide ; redémarrage pendant une lecture sans effet ancien résiduel ; vitesse ×2 ; bandeau à 390 px sans débordement horizontal ; aucune erreur console relevée pendant ces parcours.

La préférence système de réduction des mouvements est prise en charge par les animations et le CSS, mais n’a pas été exercée sur un appareil dédié. Les durées et les niveaux sonores restent ajustables après retours de testeurs. La solution aux parties bloquées par dispersion reste une décision distincte.
