# Canaan — Comparaison de trois profils de joueurs

Date : 25 octobre 2026. Règles inchangées pendant la campagne : journey.4, cinq étapes, main renouvelée, récupération après pioche, blessure globale du principal. Rapport généré depuis les résultats enregistrés.

## Protocole et limites

- 60 situations : graines 1, 2, 7, 19 et 42 × trois caravanes × quatre parcours. Chaque profil reçoit les mêmes graines, caravanes et routes imposées. Les choix de trajet ne sont donc pas évalués comme décisions adaptatives.
- Bon joueur : heuristique existante, combinaisons de membres et renforcements pour atteindre les conditions, priorités préparatifs/vivres/principal, soins aux blessés et choix raisonnés des récompenses. Il ne regarde pas les futurs tirages ni les futures victimes. Ce programme n'est pas une mesure empirique de compétence humaine.
- « Parfait » : oracle qui connaît les résultats de trois stratégies prédéfinies (balanced, provisions, economy) et garde le meilleur. Classement : victoire, avancement, pertes définitives, épuisement, PV, puis tours. Il peut retenir un voyage plus long mais plus sain. Ce n'est ni une recherche exhaustive ni une preuve de stratégie optimale ; ses résultats sont une référence optimiste limitée à ce portefeuille. La stratégie du bon joueur en fait partie : la comparaison est volontairement asymétrique.
- Aléatoire : action tirée uniformément dans la liste légale, incluant fin de tour, affectations irréversibles, pouvoirs disponibles, soins de camp, départ du camp et refus des offres. Son générateur de choix est distinct de celui du jeu. Aucun réflexe de survie ni connaissance stratégique.
- 180 résultats de profils, issus de 240 trajectoires effectivement simulées (trois stratégies d'oracle, dont celle du bon joueur, et une aléatoire). Le meilleur résultat d'oracle est sélectionné, pas une quatrième trajectoire indépendante.
- Maximum 500 commandes par trajectoire ; arrêts de calcul distincts des défaites. Conservation et unicité des 17 cartes vérifiées après chaque commande. Pour les trois profils retenus, sauvegardes rejouées sans erreur et statut final contrôlé.
- Cinq graines seulement ; les résultats partageant une graine ou perdant avant un embranchement sont corrélés. Aucun intervalle statistique ni taux de victoire humain n'est déduit. Les taux ne démontrent ni ludicité ni rétention ; la durée en minutes n'est pas mesurée.

## Résultats globaux

| Profil | Victoires | Tours moyens des victoires | Vivres finaux moyens | PV finaux moyens | Famines totales |
|---|---:|---:|---:|---:|---:|
| « Parfait » : oracle de référence | 60/60 (100 %) | 21.68 | 9.45 | 26.05 | 0 |
| Bon joueur | 60/60 (100 %) | 22.23 | 9.13 | 25.13 | 0 |
| Purement aléatoire | 0/60 (0 %) | — | 4.47 | 23.87 | 0 |

Arrêts au plafond : oracle 0, bon 0, aléatoire 0. Les vivres et PV finaux des profils perdants sont mesurés à leur défaite, et ne sont donc pas directement comparables à ceux d'un voyage terminé. Causes finales de l'aléatoire : blocked : 60. Son nombre moyen de tours avant arrêt est 4.4.

## Parcours et caravanes

| Passage intermédiaire | Bon : victoires | Bon : tours gagnants | Oracle : victoires | Oracle : tours gagnants |
|---|---:|---:|---:|---:|
| marsh → oasis | 15/15 | 21.27 | 15/15 | 21.27 |
| marsh → ruins | 15/15 | 19.93 | 15/15 | 20.47 |
| pass → oasis | 15/15 | 25.07 | 15/15 | 23 |
| pass → ruins | 15/15 | 22.67 | 15/15 | 22 |

| Caravane | Bon : victoires | Bon : tours gagnants | Oracle : victoires | Aléatoire : victoires |
|---|---:|---:|---:|---:|
| builders | 20/20 | 22.6 | 20/20 | 0/20 |
| watchers | 20/20 | 22.85 | 20/20 | 0/20 |
| conquerors | 20/20 | 21.25 | 20/20 | 0/20 |

Régions franchies par le bon joueur (les valeurs de sortie peuvent inclure le ravitaillement automatique du camp) :

| Région | Franchissements | Tours moyens | PV de sortie moyens | Vivres de sortie moyens |
|---|---:|---:|---:|---:|
| salt-region | 60 | 4.07 | 25.93 | 10.40 |
| marsh | 30 | 2.80 | 28.27 | 11.27 |
| oasis | 30 | 4.67 | 26.47 | 11.40 |
| highlands | 60 | 4.38 | 25.60 | 11.65 |
| canaan | 60 | 4.70 | 25.13 | 9.13 |
| ruins | 30 | 4.70 | 26.33 | 11.03 |
| pass | 30 | 6.00 | 25.73 | 10.67 |

## Points forts observés

1. Le moteur supporte les trois comportements sans commande acceptée incohérente ni perte/duplication de carte. Les choix, les cinq régions et les sauvegardes restent exécutables dans ce protocole.
2. La planification fait une différence nette : le profil organisé réussit 60/60, contre 0/60 pour l'aléatoire. Les objectifs demandent davantage que distribuer des membres sans lire leurs conditions.
3. Plusieurs chemins de victoire existent : les tableaux documentent chaque parcours et chaque caravane, avec des durées et états de sortie différents. Cela prouve leur accessibilité dans cet échantillon, pas que leurs choix sont équilibrés ou amusants.
4. Le renouvellement de main permet au joueur organisé de maintenir ses actions : 28.68 objectifs secondaires accomplis en moyenne par voyage. Les récupérations et le recyclage ne créent pas de blocage technique dans ces essais.

## Points durs et risques de conception

1. **Survie trop peu contraignante pour le profil organisé.** Bon joueur : 0 famines, 0 pertes définitives moyennes, 9.13 vivres moyens à la fin. Les cinq étapes ne suffisent pas ici à faire réellement fonctionner la famine comme risque central. L'oracle confirme la marge, mais n'apporte pas une preuve d'optimalité.
2. **Soins importants face aux blessures.** Le bon joueur subit 26.53 PV de dégâts par voyage, reçoit 19.47 PV de soins explicites, dont 14.7 soins de camp. La récupération automatique des épuisés à 1 PV s'ajoute à ces soins et n'est pas comptée dans cet indicateur. Hypothèse à tester : le camp et les récompenses effacent trop d'usure.
3. **Échec précoce de l'aléatoire par blocage.** Causes et tours figurent plus haut. Le profil aléatoire n'est pas un débutant réaliste : il ignore totalement les avertissements et les conditions. Cela suggère néanmoins de tester l'apprentissage des préparatifs et des engagements irréversibles avant de renforcer les dégâts ou d'ajouter des ressources.
4. **Écart de maîtrise à préciser.** L'oracle et le bon joueur sont proches ; un bon taux peut signaler une heuristique suffisante, pas une profondeur stratégique validée. Un futur profil débutant qui comprend les règles mais choisit mal ses priorités serait plus informatif que le hasard pur pour les tests d'accueil.
5. **Risque de rentabilité excessive des objectifs facultatifs.** Le nombre de secondaires terminés, les réserves finales et les soins indiquent que le profil organisé peut se réapprovisionner régulièrement. Vérifier les récompenses et le coût du temps avant d'augmenter uniformément les seuils.

Objectifs les plus occupés par le bon joueur :

| Région et objectif | Réussites | Tours occupés | Dégâts subis par leurs membres |
|---|---:|---:|---:|
| canaan · Archives du seuil | 40 | 158 | 7 |
| salt-region · Stèles du gué | 36 | 144 | 0 |
| salt-region · Passage des pillards | 60 | 132 | 72 |
| highlands · Passerelle du vent | 50 | 122 | 64 |
| highlands · Provisions de la corniche | 44 | 122 | 20 |
| salt-region · Carrière instable | 60 | 120 | 76 |
| canaan · Gardes de la porte | 59 | 120 | 65 |
| highlands · Sentier des cordées | 60 | 110 | 57 |
| pass · Signaux du sommet | 16 | 110 | 8 |
| salt-region · Pont suspendu | 56 | 104 | 16 |
| canaan · Réparer les remparts | 46 | 103 | 20 |
| canaan · Dernier ouvrage | 48 | 101 | 60 |

Les tours occupés comptent les objectifs avec des membres au moment de terminer le tour. Les dégâts sont attribués à la position du membre au début de la commande ; ils peuvent inclure la pression globale et un déplacement ultérieur. Ils ne mesurent donc pas uniquement la menace locale. Un objectif peu réussi peut être volontairement évité : ce tableau ne suffit pas à le déclarer impossible ou mal équilibré.

## Prochaines expérimentations proposées

1. Comparer les mêmes graines et parcours en ne modifiant qu'un paramètre : soins de camp 4 → 2, puis séparément ravitaillement de camp +3 → +2. Ne pas cumuler immédiatement les deux durcissements.
2. Mesurer réussite, famines, pertes et état de sortie de chaque région ; conserver une possibilité de rattrapage par de vrais choix.
3. Ajouter un profil débutant cohérent et observer un humain sur les préparatifs et l'irréversibilité. Améliorer la lisibilité avant toute remise en cause de ces règles validées.
4. Introduire ensuite le recrutement comme arbitrage de ressources, plutôt qu'une source gratuite annulant les pertes.

Aucun équilibrage ni règle de jeu n'a été modifié pour cette campagne. Les propositions ci-dessus restent à tester et valider.

## Reproduction

Depuis app/ : node scripts/compare-profiles.mjs profile-results.json, puis node scripts/summarize-profiles.mjs profile-results.json profile-summary.json, puis node scripts/report-profiles.mjs profile-summary.json profile-results.json.

Les résultats complets contiennent les commandes rejouables et les trois stratégies candidates de l'oracle sous forme de résumés. Les métriques sont automatisées ; aucune écoute, durée humaine, appréciation de plaisir ou rétention n'a été mesurée.

## Inspection complémentaire des blocages

Les quinze départs distincts de l’aléatoire (cinq graines × trois caravanes ; les quatre routes n’ont pas encore divergé) ont été rejoués et inspectés. Tous terminent dans les Salines, sans aucun préparatif. Entre un et quatre membres restent affectés au principal, les autres sont dispersés sur les secondaires. Le blocage ne vient donc pas seulement d’une affectation massive au principal : les groupes incomplets immobilisent aussi les spécialistes ailleurs. Les soixante résultats aléatoires comportent ainsi des répétitions de ces quinze départs, et ne sont pas soixante expériences indépendantes.

Le bon joueur franchit les Marais en 2,80 tours contre 6,00 pour le Défilé. Cette différence mesure la durée de cette heuristique, pas un taux de défaite ou une préférence humaine. Les deux routes gagnent tous les cas testés.

Données conservées dans work/simulations/2026-10-25/ : profile-results.json (commandes et résultats), profile-summary.json (agrégats), profile-blockages.json (états de blocage inspectés).

## Complément : joueur moyen

Un quatrième profil à 50 % a été ajouté et testé sur les mêmes soixante situations : 9 victoires (15 %), 50 blocages et une disparition. Voir simulations_joueur_moyen_2026-10-25.md. Cette mesure nuance la recommandation de durcir les camps : tester d’abord l’impact sur ce profil et la lisibilité des engagements.
