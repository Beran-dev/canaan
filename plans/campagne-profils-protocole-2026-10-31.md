# Campagne complète — protocole des profils

31 octobre 2026. Règles campaign.6-finale-dev, politique campaign-playtest.1. Aucune modification des règles du jeu. Script : app/scripts/campaign-profile-playtest.mjs.

30 parties : profils pressé/prudent/opportuniste, cinq héros, deux scénarios par héros. Dix conditions identiques entre profils ; graines 42 et 137, normal, bannières builders/watchers/conquerors réparties cycliquement. Les confrontations sont dans l’ordre catalogue pour la première graine et inversé pour la seconde. Graine, bannière et ordre ne sont pas croisés indépendamment : pas d’estimation isolée de leur effet.

- Pressé : privilégie le principal, protections peu valorisées, pas de recherche délibérée des exceptionnels.
- Prudent : préparatifs prioritaires, tentative précoce contre un antagoniste accessible, activités de halte selon vivres/blessures. Maintient en réserve un héros à deux PV ou moins ; cette prudence peut empêcher toute utilisation d’un héros fragile.
- Opportuniste : peut investir sur plusieurs mains dans un exceptionnel, cherche ses gains quand les ressources paraissent suffisantes.

Base objectivePlan/campaignPlan conservée. Adaptation commune : actifs héros selon préconditions, tri des cartes révélées par Eshara uniquement via ses choix publics, récupération de Tirsa dans la défausse visible, répartition Maïra vers les participants les mieux protégés, priorité de soin au héros. Pas de lecture de l’ordre caché de la pioche ; longueurs des piles visibles et roster consultable à la halte. Le jeu reçoit seulement les commandes publiques ; filtrer le héros dans la vue de décision du prudent ne retire aucune carte de l’état réel.

Les profils évitent une entrée immédiatement fatale à un héros à un PV, mais n’anticipent pas toutes les combinaisons entrée/pression/vague. Hador utilise son actif seulement à au moins trois PV. Élem peut être légalement utilisé sur un secondaire à menace dont l’effet ne sera pas forcément rentable ; les profils ne sont pas des solveurs optimaux.

Première tentative de chaque campagne : les échecs ne sont pas effacés par un nouvel essai. En cas de défaite, une commande de réessai contrôle seulement la restauration du checkpoint (zones, héros, RNG) ; aucune victoire supplémentaire n’est comptée. Limite de 1600 commandes, toute limite/commande invalide est une anomalie distincte. Conservation dynamique des cartes à chaque commande et rejeu terminal identique contrôlés.

Mesures : issues, chapitre/raison/source du dommage fatal, tours des campagnes victorieuses, nombre de secondaires/exceptionnels/antagonistes, XP/promotions, famine, engagement/actifs héros, vivres et traces des décisions. Les événements exhausted concernent aussi les pouvoirs dépensés : ne pas lire leur total brut comme un nombre de compagnons mis KO.

Preuves sous app/work/campaign-profiles-2026-10-31/ : résultats incrémentaux, sauvegarde publique et douze dernières commandes par cas. Un échec précoce réduit mécaniquement ses compteurs : comparer les investissements sur les seules victoires, ou par chapitre, et donner les dénominateurs.

Ces politiques simulent des priorités ; elles ne représentent pas des populations humaines. Aucun taux de victoire humain, durée réelle, plaisir ou rétention ne peut en être déduit. Le pilote précédent cinq victoires à une graine ne constituait pas une validation générale.

## Extension aux difficultés élevées

Même politique campaign-playtest.1, aucun taux aléatoire de mauvais coups ajouté. Les dix conditions sont répétées pour les trois profils en hard puis extreme : 60 tentatives supplémentaires, comparées aux 30 normales déjà conservées. En difficile, 7 vivres initiaux et +2 au seuil du principal ; en extrême, 5 vivres et +4, contre 9 et +0 en normal. Les autres paramètres et le défaut connu du passif Eshara restent inchangés.

Commandes depuis app/ : node scripts/campaign-profile-playtest.mjs hard puis extreme ; rapports via node scripts/campaign-profile-report.mjs hard puis extreme. Chaque niveau écrit dans son répertoire distinct work/campaign-profiles-2026-10-31-hard ou -extreme ; aucun écrasement du pilote normal. Comparer aussi la progression avant échec, les causes et la famine : une durée courte d’une défaite précoce n’est pas une campagne victorieuse rapide.
