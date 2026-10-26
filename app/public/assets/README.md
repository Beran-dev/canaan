# Ressources de l’application

- salines.png : paysage de jeu original généré le 21 octobre 2026, direction « Le bronze et le sel » ; ressource distincte des planches conceptuelles.
- portraits.png : atlas original de six portraits généré le 21 octobre 2026, 3 colonnes × 2 lignes. Réutilisé provisoirement par les douze minions. Le cadrage est réalisé en CSS, pas par des images d’interface contenant du texte.
- menu.wav : composition procédurale originale « Le fil de la route », version 2 validée pour le menu. PCM stéréo 44,1 kHz, 64 secondes. Fichier copié pour rendre app/ autonome.
- mark.svg : marque vectorielle locale, sans police extérieure.

Les règles, noms, valeurs et états sont construits par les composants HTML. Les scènes des objectifs sont actuellement des cadrages du paysage commun. Le manifeste src/infrastructure/assets.js est le point d’entrée des médias utilisés par les composants. Les fonds CSS locaux utilisent les mêmes fichiers.

Références de conception dans le dépôt : design/art-direction/. Ces planches ne sont pas chargées dans l’application.
