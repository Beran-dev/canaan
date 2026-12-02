# Campagne — première tranche expérimentale

30 octobre 2026. Sources web uniquement, règles `campaign.1-dev`. Contrat : [campagne-contrat-v1](../design/campagne-contrat-v1.md). Le porteur a demandé de reporter le design des héros et d’implémenter le reste : aucun héros canonique ni échec héroïque inventé.

## Livré

Menu Campagne distinct, sélection de bannière/difficulté/graine, Canaan assiégée → halte → Sarel, fin de tranche explicite et export JSON. Aram/Sévra sont des antagonistes distincts hors des quatre secondaires, neutralisables avant leurs prochains effets ; sortie possible sans les affronter, faits conservés. Digue de Sarel : choix de rupture avec une blessure ou maintien avec deux vivres, coûts visibles et faits différents. Tazir indisponible sans bouton réinitialisant la caravane.

Famine propre à la campagne (blessure puis défausse, KO/XP), progression bronze 10 puis argent 40 nouveaux XP, choix immédiats de promotions, douze effets personnels expérimentaux répartis en trois familles, deux équipements et remplacement/refus. Une seule activité de halte avec cohorte d’entraînement figée avant récupération. Blessures, objets et promotions persistent ; bonus temporaires expirent. Primitives de bénédiction testées mais aucune récompense de bénédiction ajoutée.

Session de commandes déterministes, options/graine/difficulté versionnées, checkpoint expérimental par chapitre, historique des tentatives et rejeu après défaite/réessai. Sauvegarde `canaan.v2.campaign-save` séparée de `canaan.v2.journey-save`, refus atomique et conservation des incompatibles. Les fichiers du prototype, les illustrations et la partie utilisateur n’ont pas été utilisés pour ces vérifications.

## Vérifications

- Suite complète après intégration initiale : **216/216**. Après ajout du choix de digue, du rejeu incluant réessai et des finitions : **34/34 contrôles ciblés** campagne, sauvegarde, voyage, choix, types d’objectifs, cibles et architecture. Ne pas présenter le nombre de tests de la première passe comme celui d’une nouvelle suite complète finale.
- Tests de comportements : famine 1/2/4 distincts et reproductibles, KO gardant rareté/objets, neutralisation unique, victoire avant danger, cohorte et unicité de halte, promotions 10 puis 40, or sans effet argent non amélioré, reprise pendant promotion sans double gain, deux objets dans l’influence/remplacement d’un seul, bénédiction par unité explicite, rollback et rejeu multi-tentatives par commandes publiques. Les états synthétiques couvrent les seuils rares ; ils ne sont pas présentés comme des parties naturelles.
- Edge headless, serveur localhost à port éphémère et profil `app/work/campaign-2026-10-30/ui/test-profile` séparé : **12 vues** (Sarel, halte, offre d’équipement, fin de tranche × 1140/825/390 px), clic, dépôt par pointeur sur l’antagoniste, reprise identique, consultation et retour au choix, soins à la halte, activité verrouillée puis transition à Sarel. Voyage rapide local de test identique octet pour octet. Mouvement réduit, aucune erreur JS/HTTP ni débordement horizontal. Le lancement a nécessité de sortir du bac à sable Windows ; aucun profil utilisateur ouvert. Captures avec attente des portraits/cadres CSS, vérification visuelle bureau/mobile/offre.

Preuves : `app/work/campaign-2026-10-30/simulations.json`, `fixtures.json`, `ui/checks.json` et captures. Scripts reproductibles : `app/scripts/campaign-simulations.mjs`, `campaign-ui-smoke.cjs` ; Playwright externe de développement via `CANAAN_PLAYWRIGHT_MODULE`, aucune dépendance d’exécution ajoutée.

## Parties automatisées

Politique `campaign-pilot.1`, bannière Bâtisseurs, roster initial, pas de héros. Information de jeu visible ; pas de lecture du futur de la pioche pour choisir une affectation. À la halte seulement, roster complet consultable. Décisions et progression passent par les commandes publiques. Les erreurs de politique et limites de 500 actions sont des erreurs d’outil, pas des défaites.

Pilote : graine 42 × rapide/prudent/opportuniste × fourrager/soigner/entraîner = neuf cas en difficulté `normal`. Comparaison : graines 42/137/2026 × trois profils × `normal`/`hard`/`extreme`, halte autonome = 27 cas. Les résultats ci-dessous correspondent à la version comprenant la digue. Chaque cas a été restauré par rejeu et comparé à l’état terminal.

| Lot | Profil | Cas | Fins de tranche | Tours | KO ordinaires | Blessures | Antagonistes neutralisés |
| --- | --- | ---: | ---: | --- | ---: | ---: | ---: |
| Pilote | Rapide | 3 | 3 | 9 | 3 | 27 | 3 |
| Pilote | Prudent | 3 | 3 | 11 | 6 | 21 | 0 |
| Pilote | Opportuniste | 3 | 3 | 11 | 8 | 24 | 0 |
| Comparaison | Rapide | 9 | 9 | 8–11 | 8 | 52 | 1 |
| Comparaison | Prudent | 9 | 9 | 8–12 | 8 | 39 | 1 |
| Comparaison | Opportuniste | 9 | 9 | 8–12 | 8 | 48 | 1 |

**36 fins de tranche, 36 rejeux identiques, aucune erreur/limite d’actions, aucune famine ni promotion naturelle**. Les KO comptent uniquement les membres, jamais les pouvoirs épuisés. Les victimes de famine et les promotions sont donc prouvées par tests ciblés, pas par cette matrice. Le total d’XP attribué ne signifie pas que l’XP a été conservée après les KO.

## Limites et suite

Les profils prudent/opportuniste restent proches et ne recherchent pas systématiquement un antagoniste incomplet ; le nom d’un profil ne garantit pas qu’il ait réalisé son intention. Aucun ajustement de contenu pour leur imposer un taux de victoire différent. Réussir tous ces cas sans héros ne démontre ni l’équilibre futur ni le plaisir humain.

Héros et Ironman différés ; checkpoint canonique à revoir avec eux. Promotions personnelles encore limitées à trois familles, roster sans recrues, quatre secondaires fixes/réserve vide. Les bénédictions n’ont ni objectif porteur ni découpage canonique des unités. Les conséquences futures de la digue et les variantes finales d’Aram/Sévra sont des faits disponibles, pas des chapitres déjà produits. Carte de fuite provisoire et illustrations de campagne à faire ; aucun asset validé remplacé.

Suite : designer les héros, préciser leurs dégâts/échecs et le contrat définitif de checkpoint, enrichir les effets individuels et la réserve, tester la lecture de l’antagoniste et de la halte avec des humains, puis Tazir et les cinq confrontations. Pas de ZIP Windows reconstruit ni de publication.
