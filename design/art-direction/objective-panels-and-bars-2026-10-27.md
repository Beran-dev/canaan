# Panneaux d’objectifs et barres segmentées

Intégré au web le 27 octobre 2026, sans changement de règles.

## Objectifs

Survol ou focus du nom : panneau opaque avec illustration, conditions/progression réelle, gains ou approches alternatives (coûts et blessures de réussite compris), dangers/échéance, puis texte d’ambiance régional. Les noms sont des boutons accessibles ; clic ouvre la fiche complète. Échap ferme l’aperçu. Panneau top-layer borné à la fenêtre, sans déplacer le plateau ni intercepter la cible sous lui. Les textes d’objectifs du catalogue narratif sont maintenant utilisés par ces aperçus.

Les légendes des préparatifs et la menace du principal ont un fond clair opaque pour rester lisibles sur le bas-relief.

## PV

Barre de PV sur une seule ligne horizontale dans les aperçus main/affectés et la fiche de membre : un segment par PV maximum ; remplis = PV restants, vides = PV manquants. Nombre et libellé accessibles conservés ; membres blessés en rouge, membres intacts en vert. Le coût des pouvoirs reste distinct, sans barre PV.

## Progression des objectifs

Les jauges natives conservent leur valeur réelle et leurs libellés accessibles. Segmentation visuelle par point du seuil simple, ou dix segments pour une progression combinée/en pourcentage. Un segment peut être partiellement rempli ; aucune valeur n’est arrondie dans le moteur. Le mode historique indépendant n’est pas modifié.

## Vérifications

- objective-preview-smoke.cjs : principal, passage à approches et grenier en 1140/825/390 ; illustration, narration, trois zones de règles, bornes, survol/focus/Échap/clic, aucun déplacement du plateau ni changement de sauvegarde, zéro erreur JS/HTTP.
- health-bar-smoke.cjs : états 4/4, 2/4 et 0/4, quatre segments alignés sur une seule ligne en 991/390.
- segmented-progress-smoke.cjs : grenier 3/5 avec cinq segments, principal à dix segments, valeur native exacte en 991/390.
- assigned-preview-smoke.cjs et hand-preview-smoke.cjs réussis après ajout des PV ; detailed-pass-smoke.cjs réussi après correction du contraste. Captures app/work/ inspectées.

Aucune simulation ou reconstruction de distribution Windows pour ce lot visuel.

Finition des matières : jauges d’objectifs en creux de pierre avec remplissage bronze biseauté ; segments de PV émaillés vert/rouge, sertis de bronze. Vides clairs en creux, reflets et ombres discrets ; couleurs d’état et ratios exacts conservés. health-bar-smoke, segmented-progress-smoke et assigned-preview-smoke relancés avec succès ; captures inspectées.
