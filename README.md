# Canaan

Le développement du jeu se fait désormais dans **app/**. Le dossier **prototype/** reste le laboratoire historique, séparé de l’application.

## Nouvelle application

Prérequis : Node.js 22 ou plus récent. Aucune dépendance à installer.

    cd app
    node scripts/serve.mjs

Ouvrir http://localhost:5173/?engine=v2 pour le jeu actif. La racine sans paramètre reste la version précédente.

    node --test
    node scripts/check.mjs
    node scripts/simulate.mjs 100

Documentation : [guide de l’application](app/README.md), [architecture](app/ARCHITECTURE.md), [plan du MVP](plans/mvp_assets_plan.md).

## Références

- Reprise et consignes : [AGENTS.md](AGENTS.md), [état actuel](plans/etat_actuel.md), [priorités](TODO.md), [rôles spécialisés](agents/README.md).
- Règles courantes : [design/regles-v2.md](design/regles-v2.md). gameplay.md conserve la référence historique.
- Direction artistique : design/art-direction/.
- Ancienne preuve de concept : prototype/ (elle n’est plus la base du développement).

Le voyage v2 traverse cinq étapes parmi sept régions. Difficultés, graines rejouables, recrutement, soutiens et bilan sont implémentés. L’équilibrage avec des joueurs, les trajets générés et les modes persistants restent à poursuivre ; voir le point de reprise pour les preuves et limites.
