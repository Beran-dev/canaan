# Aperçu lisible des membres affectés

Refonte du 27 octobre 2026, intégrée au web. Panneau opaque ivoire et bronze commun à tout l’aperçu : nom en en-tête, portrait/jeton à gauche, domaines et PV séparés à droite, effets dans un encadré propre sous les valeurs. Les compteurs ne recouvrent plus le portrait ; les textes du plateau derrière ne traversent plus les espaces entre éléments.

Le petit jeton reste sur l’objectif, le grand aperçu reste en top-layer hors du flux. Survol et focus l’affichent ; le clic conserve l’ouverture de la fiche. Variante compacte adaptée au mobile. Les données proviennent toujours de tokenMarkup, sans mutation du moteur.

Contrôle : app/scripts/assigned-preview-smoke.cjs, profil isolé, trois tailles 1140/825/390 px, membre ordinaire et membre avec effet, aperçu borné à la fenêtre, PV présents, survol/focus/clic, aucune modification des dimensions du plateau, zéro erreur JS. Captures app/work/assigned-preview-*.png inspectées. Syntaxe du composant vérifiée.

Extension à la main : même panneau pour membres et pouvoirs, avec coût, épuisement/défausse et consigne des pouvoirs globaux. Ancienne infobulle texte supprimée. Fermeture pendant le drag et avec Échap ; aperçus hors des cartes pour éviter de les copier dans le fantôme. Contrôles hand-preview-smoke.cjs (trois formats), token-drag-smoke.cjs (souris, tactile, annulations, pouvoirs, réduction des animations) et assigned-preview-smoke.cjs réussis. Captures app/work/hand-preview-*.png inspectées.
