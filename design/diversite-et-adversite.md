## Règle courante journey.11 — 30 octobre 2026

Personnalités de Sarel/Tazir/Méren intégrées : [résultats](../plans/personnalite-regions-resultats-2026-10-30.md). Équipement +2 domaine donne aussi +2 influence générale. Cette règle ne change ni Marche forcée ni le bonus conditionnel de la Contremaîtresse. Le coût temporel des détours et la repioche persistent ; Gardes −2/Audience −6 inchangés. Sections suivantes historiques.

## Règle courante journey.10 — 29 octobre 2026

Le gel périodique du principal de Rémat vise le plus robuste, sans changement de fréquence/amplitude/protections. Danger local de son exceptionnel toujours sur le plus fragile. Aucune autre famille ajustée ; préparatifs, seuils, vivres et famine conservés. [Expériences, contre-exemples et décision](../plans/reequilibrage-objectifs-resultats-2026-10-29.md).

## Mise à jour du 29 octobre 2026 — journey.9

Les sections de ce document définissant préparatifs obligatoires, alarmes secondaires globales, renforts automatiques et échéances régionales journey.8 sont historiques et remplacées par la [refonte intégrée](../plans/refonte-objectifs-resultats-2026-10-29.md) et le [catalogue actif](catalogue-objectifs-journey9-2026-10-29.md). Approches facultatives, pouvoirs tactiques, talents et réserve finie sont conservés avec leurs portées explicites. Les nouveaux dangers ne se superposent pas aux anciennes sanctions.

# Diversité et adversité — lot du 25 octobre 2026

Implémenté dans le voyage web, règles `canaan.v2.journey.8`. Ce document décrit le lot livré après les propositions validées ; les anciennes sections de regles-v2.md restent historiques lorsqu'elles divergent.

## Cadre conservé

Cinq étapes, sept régions, quatre parcours fixes. Affectations irréversibles, aucun plafond de participants. Famine 1/2/4 sans annonce des victimes, remise à zéro à l'entrée d'une région seulement. Blessures et équipements persistants ; récupération des épuisés et pouvoirs à la transition. Normal/Difficile/Très difficile inchangés : camps 4 soins/+3 vivres, 2/+1, 0/0. Pas de ressource supplémentaire.

## Approches et coûts de réussite

Au premier membre affecté à un lieu proposant des approches, un panneau présente les méthodes, conditions, coûts et gains. Le membre reste en main jusqu'au choix. « Annuler l'affectation » annule uniquement ce premier geste. Une fois validés, l'approche et l'engagement ne sont plus modifiables. Les membres suivants rejoignent directement le groupe.

Le coût de vivres est payé à l'engagement, une seule fois. Les blessures d'un raccourci sont réparties par le joueur à la réussite, avant les récompenses. Elles utilisent les protections habituelles et peuvent épuiser des membres ; la réussite acquise est néanmoins résolue. Elles ne sont pas annulées par Diversion.

| Lieu | Méthodes et gains |
|---|---|
| Barrage des pillards — Salines | Combattre : Guerre 7 → Passage et +2 vivres. Négocier : Science 6 et payer 1 vivre à l'engagement → Passage et révéler les deux prochains lieux. |
| Passerelle brisée — Défilé | Réparer : Travail 6 et Science 3 → Ouvrage et +1 vivre. Traverser de force : Guerre 5 → Ouvrage, mais répartir 2 blessures à la réussite. |
| Corniche fissurée — Hauts plateaux | Même alternative réparation/raccourci que la passerelle. |
| Puits enseveli — Oasis | Extraire : Travail 5 → +2 vivres. Consolider : Travail 4 tenu deux résolutions → +4 vivres. |

Autres rencontres :

- Tour de guet, Salines : Guerre 4 et Science 3 → Itinéraire et protection de la prochaine menace locale d'un autre lieu choisi.
- Archives sous les décombres, Cité ensevelie : Science 6 et Travail 3 → Itinéraire et choix d'un pouvoir de défausse à placer au sommet de la pioche. Pas de pioche immédiate.
- Balise avant la tempête, Oasis : Travail 4 et Science 2 → Itinéraire ; protection locale supplémentaire seulement avant le tour 3.
- Marché des caravanes, réserve de la Cité ensevelie : Science 4 → échange facultatif d'un pouvoir de la main contre un soutien parmi deux offres déterministes. Le nouveau rejoint la défausse. Le précédent est retiré du voyage et conservé en zone `burned` avec statut `retired`, sans être compté comme une victime humaine de famine. `cardCount` inclut les cartes retirées.

## Outils tactiques

Ces cinq pouvoirs rejoignent les offres des autels, en plus du Baume et du Feu de veille ; certains peuvent être proposés au marché. Aucun pouvoir n'est ajouté gratuitement au paquet de départ.

| Pouvoir | Effet | Commandement / destination après usage |
|---|---|---|
| Diversion | Neutraliser les menaces locales d'un lieu pour ce tour, y compris son alarme ponctuelle. | 1 / épuisé jusqu'à la région suivante |
| Marche forcée | Sur un lieu occupé demandant un domaine, payer 1 vivre et donner +3 au total d'un domaine choisi pour ce tour. Pas +3 par membre, ni d'influence générale. Une fois par lieu et par tour. | 1 / défausse |
| Lecture des présages | Regarder les trois premières cartes de pioche et choisir leur ordre, sans piocher ni remélanger. | 1 / défausse |
| Travail de nuit | Ajouter une validation à une tenue dont le seuil est actuellement atteint, puis répartir une blessure dans son groupe. Si la blessure fait perdre le seuil, la tenue est remise à zéro. Réussite à la résolution normale seulement. | 1 / épuisé |
| Préparatifs minutieux | Réduire de 2 un seuil de domaine sur un lieu vide sans approche. Non cumulable ; disparaît avec le lieu ou la région. | 1 / épuisé |

Les protections de lieu ne se cumulent pas. Une protection de Tour de guet annule une prochaine menace locale, puis est consommée. Diversion couvre les menaces locales du tour. Ni l'une ni l'autre ne couvre les échéances régionales, la pression du principal, les coûts de réussite ou la famine.

## Talents et recrutement

- **Éclaireuse** : révéler le prochain lieu de la réserve à son affectation, une fois par membre et par région. Le membre initial m8 reçoit ce talent ; une recrue Éclaireuse des pistes (1/2/0, 2 PV) rejoint les offres des Salines.
- **Porteur des blessés** (0/0/2, 3 PV), offre du Défilé : après une réussite, proposer un soin de 1 PV à un autre participant survivant blessé. Une occasion par membre et par région ; refus possible.
- **Chanteuse des veillées** (0/2/0, 2 PV), offre de l'Oasis : le premier pouvoir ciblant son groupe coûte 1 commandement de moins, minimum zéro. Limite commune d'une réduction par région, même avec plusieurs Chanteuses. Aucun rabais sur les pouvoirs globaux.
- **Contremaîtresse** (1/0/2, 3 PV), offre des Ruines : +1 Travail sur les conditions demandant réellement deux domaines différents. Aucun bonus d'influence générale ; une alternative entre deux domaines ne suffit pas.

Dans ces quatre régions, la nouvelle recrue complète les deux offres existantes : trois cartes proposées, avec pagination et refus. Les autres régions conservent deux offres. Recrues et pouvoirs gagnés rejoignent la défausse.

## Adversité

Les échéances ci-dessous sont ponctuelles, visibles et enregistrées une seule fois. Elles surviennent après les réussites et seulement si le principal n'a pas permis de quitter la région. Un lieu remplacé ce tour ne subit pas immédiatement les dangers régionaux ciblant des objectifs. Un seuil n'augmente que si le lieu concerné est encore actif ; aucun préparatif obligatoire n'est retiré.

| Région | Fin du tour 3 | Fin du tour 5 |
|---|---|---|
| Salines | +1 Science sur la Tour de guet encore ouverte. | Perdre 1 vivre. |
| Marais | +1 Travail sur l'ouvrage encore ouvert. | Une blessure par groupe engagé dans un ouvrage. |
| Défilé | +1 Guerre au barrage encore ouvert. | Une blessure par groupe engagé sur un passage. |
| Oasis | Réduire de 2, minimum zéro, la récompense de base du premier ravitaillement encore ouvert. | Perdre 1 vivre. |
| Ruines | Les archives encore ouvertes deviennent instables. | Répartir deux blessures sur leur groupe s'il est encore présent. |
| Hauts plateaux | +1 Guerre sur le passage encore ouvert. | Une blessure par groupe engagé dans un ouvrage. |
| Canaan | +1 Guerre sur le passage encore ouvert. | Perdre 2 vivres. |

Le Barrage des pillards possède en plus une alarme locale : après trois résolutions depuis son apparition, s'il reste ouvert, perdre 2 vivres, même sans membre affecté. Cette alarme ne se répète pas ; son échéance figure sur le parchemin et dans les dangers régionaux. La perte de vivres ne déclenche pas directement de famine : la consommation habituelle applique ensuite la règle normale.

Les sentinelles du Défilé reçoivent +1 Guerre à chaque fin de tour non victorieux où leur lieu demeure ouvert, trois fois au maximum. Le renfort régional annoncé au tour 3 est distinct de ce plafond de trois renforcements.

## Sauvegarde et limites

Les commandes, décisions d'approche, paiements, blessures, échéances et échanges sont rejouables. Une sauvegarde journey.7 est refusée par le moteur journey.8. Lorsqu'une nouvelle partie remplace cet emplacement, l'ancien texte est archivé sous une clé locale distincte avant toute écriture ; pas de migration silencieuse. Les anciens fichiers de référence restent présents, de nouveaux scénarios portent les nouvelles règles.

Le détecteur conserve les blocages qu'il sait prouver. Les pouvoirs ou talents non analysés rendent la situation indéterminée et ne déclenchent pas un faux game over. Il ne constitue pas un solveur exhaustif.

Ce lot ne comprend pas les équipements avec malus, les recrues arrivant blessées ni un nouveau mode de difficulté. Leur intérêt reste à examiner après des parties humaines avec les nouveaux outils.
