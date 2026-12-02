# Campagne complète — playtest simulé par profils

31 octobre 2026. Règles campaign.6-finale-dev, politique campaign-playtest.1. [Protocole détaillé](campagne-profils-protocole-2026-10-31.md). Aucune règle du jeu modifiée.

## Résultat

30 premières tentatives appariées : trois profils × cinq héros × deux conditions. Difficulté normale, graines 42/137, trois bannières réparties, deux ordres de confrontation. Ce sont dix conditions par profil, pas une estimation de taux de victoire humains. Les effets de graine, bannière et ordre ne sont pas isolés.

| Profil | Victoires / parties | Tours moyens des victoires | Intervalle | Secondaires / victoire | Exceptionnels / victoire | Antagonistes / victoire | Promotions / victoire |
| --- | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| Pressé | 10/10 | 54.2 | 49–58 | 29.3 | 0 | 2.2 | 12.3 |
| Prudent | 10/10 | 61.5 | 58–70 | 31.9 | 0 | 3.9 | 11.4 |
| Opportuniste | 6/10 | 65.7 | 60–75 | 37.2 | 7.8 | 2.2 | 11.5 |

Les compteurs de secondaires incluent les exceptionnels. Les moyennes de la première table portent sur les seules victoires : 10, 10 et 6 cas. Sur les six conditions où les trois profils gagnent, les moyennes appariées sont **54,3 / 62,2 / 65,7 tours** (pressé/prudent/opportuniste). Aucun événement de famine dans les 30 cas.

Le pressé consomme moins de tours tout en remportant ses dix cas. Le prudent neutralise davantage de chefs mais n’obtient aucune victoire supplémentaire dans cet échantillon. L’opportuniste réussit environ huit exceptionnels par victoire et paie davantage de temps ; ses quatre défaites imposent de distinguer coût stratégique et mauvaise prévision du bot. Ces observations ne prouvent ni la domination générale d’un style, ni l’inutilité des protections.

## Les dix conditions appariées

V = victoire, nombre de tours total. D = défaite, nombre de chapitres accomplis avant l’échec. Un même héros et une même graine ont la même bannière et le même ordre pour les trois profils.

| Héros | Graine | Bannière | Pressé | Prudent | Opportuniste |
| --- | ---: | --- | --- | --- | --- |
| maira | 42 | builders | V · 54 tours | V · 61 tours | D · 0/12 chapitres |
| elem | 42 | watchers | V · 58 tours | V · 70 tours | V · 75 tours |
| eshara | 42 | conquerors | V · 53 tours | V · 59 tours | D · 0/12 chapitres |
| hador | 42 | builders | V · 54 tours | V · 58 tours | V · 67 tours |
| tirsa | 42 | watchers | V · 54 tours | V · 62 tours | D · 7/12 chapitres |
| maira | 137 | watchers | V · 56 tours | V · 61 tours | V · 65 tours |
| elem | 137 | conquerors | V · 58 tours | V · 60 tours | V · 67 tours |
| eshara | 137 | builders | V · 55 tours | V · 60 tours | D · 2/12 chapitres |
| hador | 137 | watchers | V · 49 tours | V · 60 tours | V · 60 tours |
| tirsa | 137 | conquerors | V · 51 tours | V · 64 tours | V · 60 tours |

## Défaites diagnostiquées

| Cas opportuniste | Lieu | Tour local | Source fatale | Chapitres accomplis |
| --- | --- | ---: | --- | ---: |
| maira, graine 42 | canaan-siege | 1 | Aram, maître de l’assaut | 0 |
| eshara, graine 42 | canaan-siege | 2 | Aram, maître de l’assaut | 0 |
| tirsa, graine 42 | pursuer-camp | 2 | local | 7 |
| eshara, graine 137 | tazir-refuge | 3 | Le Prévôt des puits | 2 |

Les quatre défaites sont hero-dead. Maïra et Eshara à Canaan ont subi une entrée à −1 PV puis la pression d’Aram. Tirsa tombe sous le danger local du relais des chevaux ; l’autre Eshara sous le Prévôt à Tazir. Les douze dernières commandes et événements dommage/famine/défaite sont conservés pour chaque cas. Le bot évite l’entrée immédiatement fatale mais ne prévoit pas suffisamment les dégâts ultérieurs : ces échecs ne démontrent pas que le profil opportuniste est injouable pour un humain.

## Usage des héros et défaut constaté

Engagements du héros par victoire : 8,7 pressé, 1,9 prudent, 10,7 opportuniste. Actifs par victoire : 9,5 / 8,4 / 8,8. Un actif peut être utilisable sans engagement ; ces deux mesures ne se confondent pas. Le prudent garde les héros à deux PV ou moins en réserve, ce qui protège les héros fragiles mais contourne une partie de leur risque d’engagement. Cette stratégie mérite un essai humain ; aucune obligation d’engagement n’est proposée comme règle acquise.

**Défaut de couverture du passif d’Eshara confirmé.** Rejeu instrumenté du cas pressé/Eshara/42/Conquérants : six déclenchements sites-revealed, dont quatre à liste vide dans le sanctuaire, la forteresse, le camp et les terres de Canaan. Les deux premiers renseignent correctement Sarel/Tazir. Le code cherche le prochain lieu dans CAMPAIGN_CHAPTERS, encore limité aux trois débuts de campagne ; le parcours libre et le retour ne sont pas couverts. Son actif reste utilisé et les deux cas pressés gagnent. Preuve : app/work/campaign-profiles-2026-10-31/eshara-intel-diagnostic.json. Il faut définir la prévision au moment où le prochain chapitre n’est pas encore choisi, puis corriger cette couverture sans inventer de lieu caché.

## Fiabilité et contrôles

30/30 états terminaux rejoués à l’identique, conservation dynamique à chaque commande, zéro erreur/limite de commandes. Pour les quatre défaites, un réessai vérifie zones, héros et RNG du checkpoint ; aucune nouvelle tentative complète ni victoire de rattrapage comptée. Aucun profil utilisateur/sauvegarde réelle touché. Aucun changement de gameplay, aucun contrôle UI ni suite générale relancé pour ce travail de simulation. Les événements exhausted incluent aussi les pouvoirs dépensés ; le champ exhaustedCards n’est pas un nombre de compagnons KO.

Commandes depuis app/ : node scripts/campaign-profile-playtest.mjs puis node scripts/campaign-profile-report.mjs. Preuves, sauvegardes et résultats : app/work/campaign-profiles-2026-10-31/ ; summary.json contient les agrégats et durées par chapitre avec leurs dénominateurs.

## Prochaines actions motivées

1. Corriger la couverture du passif d’Eshara après avoir précisé sa prévision à un embranchement libre.
2. Comparer l’opportuniste actuel à une seule variante de prévision entrée + pression + danger local, à règles fixes et sur ces mêmes conditions. Ne pas baisser les seuils du jeu pour compenser une erreur du bot.
3. Faire jouer le héros fragile et les exceptionnels : compréhension des dégâts du prochain tour, plaisir du risque, intérêt de garder le héros en réserve. Les simulations ne mesurent ni plaisir, ni durée réelle, ni rétention.
4. Après ce diagnostic, étendre les graines et croiser séparément bannières/ordre/difficulté si une décision d’équilibrage le nécessite ; pas de nouvelle matrice massive automatique.
