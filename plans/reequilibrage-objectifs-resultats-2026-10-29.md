# Rééquilibrage des objectifs — livraison journey.10

29 octobre 2026. Exécution de [la consigne](consignes-reequilibrage-objectifs-journey9.md). Sources web actualisées ; Windows 0.4.4 reste en journey.8. Aucun ZIP produit, aucune publication ni commit global.

## Décision livrée

Une seule règle du joueur change : **à Rémat, le gel périodique vise le plus robuste de chaque groupe engagé, au lieu du plus fragile**. Fréquence inchangée : tous les deux tours. Dégât inchangé : 1 PV. Passage supprime toujours le coût d’entrée ; Ouvrage protège toujours les groupes secondaires, pas le principal. Le danger local de l’exceptionnel de Rémat reste sur le plus fragile.

Règles versionnées en **canaan.v2.journey.10**. Les sauvegardes journey.9 et journey.8 restent refusées et préservées, sans migration. Les fixtures journey.9 ont été conservées, et de nouvelles fixtures journey.10 ont été ajoutées. Préparatifs facultatifs, engagements irréversibles, cinq étapes/sept régions/quatre parcours, quatre secondaires et famine restent inchangés. Aucun gain ou seuil principal n’a été augmenté.

Une politique de simulation **objectives.4** estime la réserve de vivres, le retour des participants après repioche et la croissance future du seuil avant d’investir. Cette politique n’est pas une règle du joueur et n’ajoute aucune ressource.

## 1. Politique, à règles journey.9 constantes

Premier essai objectives.3 : 12 paires de voyages, graine 7/builders, quatre parcours et trois difficultés. Résultats identiques à objectives.2 : quatre victoires et 16 réussites exceptionnelles par politique. La réserve estimée restait permissive ; cette absence d’amélioration est conservée dans les preuves.

Second essai : 12 paires, graine 42/watchers, mêmes parcours/difficultés. Objectives.4 ajoute la croissance pendant l’investissement/repioche et deux tours de marge. Les commandes légales, tirages et règles restent ceux du joueur.

| Politique | Voyages | Victoires | Exceptionnels réussis | Pertes famine | Épuisements |
| --- | --- | --- | --- | --- | --- |
| objectives.2 | 12 | 1 | 3 | 156 | 58 |
| objectives.4 | 12 | 2 | 1 | 144 | 59 |

Cas révélateur : Sarel/Tazir, normal, graine 42/watchers. Objectives.2 investit dans l’Audience et disparaît ; objectives.4 y renonce et gagne. Sur Sarel/Méren, même couple et difficulté, les deux gagnent mais objectives.4 évite un investissement exceptionnel. Le gain n’est pas généralisé à tous les cas : les épuisements agrégés augmentent légèrement. Les motifs de renoncement et les estimations sont enregistrés par commande.

La prévision est une heuristique : main, défausse et groupes visibles, moyenne de contribution visible et deux renouvellements estimés pour les vainqueurs. Elle n’inspecte ni le contenu ni l’ordre caché de pioche. Elle ne résout pas les combinaisons optimales de pouvoirs et ne garantit pas une durée réelle.

## 2. Accès aux protections — variantes rejetées

18 états de départ : neuf Namar et neuf Sarel, issus des couples 7/builders, 42/watchers, 113/conquerors, en trois difficultés. Comparaison de départ direct, une protection pertinente et, à Sarel, deux protections. Le départ direct de ces diagnostics ignore explicitement les secondaires ; il est plus strict que le profil rapide général, qui peut encore choisir une occasion.

Variantes isolées : Tour de Namar Guerre 4 + Science 3 → Guerre 3 + Science 2 ; repérage de Sarel Science 6 → Science 4. Seuils des principaux constants. Les deux variantes ne sont jamais combinées. 90 sorties régionales mesurées, jusqu’à l’entrée suivante.

| Région | Variante | Stratégie | Cas | Tour de sortie moyen | Vivres entrée suivante | Pertes famine | PV évités par protection* |
| --- | --- | --- | --- | --- | --- | --- | --- |
| salt-region | baseline | direct | 9 | 2.0 | 7.3 | 0 | 0 |
| salt-region | baseline | one | 9 | 3.0 | 6.3 | 0 | 48 |
| salt-region | protection-namar | direct | 9 | 2.0 | 7.3 | 0 | 0 |
| salt-region | protection-namar | one | 9 | 3.0 | 6.3 | 0 | 48 |
| marsh | baseline | direct | 9 | 1.0 | 6.3 | 0 | 0 |
| marsh | baseline | one | 9 | 2.7 | 5.0 | 4 | 6 |
| marsh | baseline | several | 9 | 4.1 | 4.0 | 8 | 1 |
| marsh | protection-sarel | direct | 9 | 1.0 | 6.3 | 0 | 0 |
| marsh | protection-sarel | one | 9 | 2.7 | 5.0 | 4 | 6 |
| marsh | protection-sarel | several | 9 | 4.1 | 4.0 | 8 | 1 |

*Audit des mêmes commandes depuis leur véritable état précédent, avec seulement les liens protecteurs du principal désactivés dans un contre-calcul d’une commande. Ce n’est pas une trajectoire alternative cumulative. Les boucliers/interceptions restent actifs ; l’écart mesure les PV évités sur ces commandes, pas des pertes futures garanties évitées.

Namar : une protection coûte ici un tour et un vivre de plus, mais supprime le coût d’entrée et évite 48 PV sur neuf trajectoires protégées. L’allégement de sa condition ne change aucun résultat de ces cas. Sarel : les caravanes retenues peuvent sortir directement au premier tour ; une protection ne peut pas économiser une vague qui n’aura pas lieu. Attendre les protections peut coûter de la famine, même avec une condition moins élevée. Cela ne prouve pas l’inutilité du repérage sur une caravane plus faible ou une arrivée différente.

**Décision : conserver les conditions actuelles.** Ces essais n’étayent pas une baisse de condition et n’autorisent pas à rendre les protections obligatoires.

## 3. Exceptionnels — coût réel et variantes rejetées

Namar : neuf états initiaux et deux stratégies, condition actuelle face à Travail 6 + Science 4 au lieu de 8 + 5, minimum trois membres inchangé. Audience : les cinq états naturels du diagnostic précédent, avant tout engagement exceptionnel ; direct/Audience et investissement dans les Gardes avant direct/Audience. Les Gardes sont obtenus par commandes normales, y compris accès à leur offre, jamais ajoutés gratuitement. Aucun de ces cinq états ne possède déjà Passage.

Audience testée à Science 7 + Travail 6 au lieu de 9 + 7, minimum trois membres conservé ; réduction −6 inchangée et cumul possible avec Gardes −2. Les variantes Namar et Audience sont indépendantes. 76 sorties/fins de voyage ciblées.

| Région | Variante | Stratégie | Cas | Tour de sortie moyen | Vivres conservés | Blessures PV | Vivres exceptionnels appliqués | Équipements exceptionnels | Seuil retiré par exceptionnel |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| salt-region | baseline | direct | 9 | 2.0 | 7.3 | 54 | 0 | 0 | 0 |
| salt-region | baseline | exceptional | 9 | 3.3 | 11.4 | 48 | 54 | 9 | 0 |
| salt-region | convoi | direct | 9 | 2.0 | 7.3 | 54 | 0 | 0 | 0 |
| salt-region | convoi | exceptional | 9 | 3.0 | 11.7 | 42 | 54 | 9 | 0 |
| canaan | baseline | direct | 5 | 2.6 | 9.2 | 29 | 0 | 0 | 0 |
| canaan | baseline | exceptional | 5 | 4.4 | 7.6 | 33 | 0 | 0 | 30 |
| canaan | baseline | guards-direct | 5 | 4.6 | 5.6 | 38 | 0 | 0 | 0 |
| canaan | baseline | guards-exceptional | 5 | 7.0 | 3.2 | 41 | 0 | 0 | 30 |
| canaan | audience | direct | 5 | 2.6 | 9.2 | 29 | 0 | 0 | 0 |
| canaan | audience | exceptional | 5 | 4.0 | 8.0 | 32 | 0 | 0 | 30 |
| canaan | audience | guards-direct | 5 | 4.6 | 5.6 | 38 | 0 | 0 | 0 |
| canaan | audience | guards-exceptional | 5 | 7.0 | 3.2 | 40 | 0 | 0 | 30 |

Point important de méthode : la première politique ciblée utilisait mal les renforcements sur l’objectif exceptionnel. La politique d’intervention corrigée les joue sur l’objectif poursuivi, sans tricher sur la pioche. À règles inchangées, le convoi actuel peut alors sortir en moyenne au tour 3,3, avec davantage de vivres et son équipement conservé. Pour 7/builders, il sort au tour 4 dans les trois difficultés, contre 12 dans l’ancien diagnostic ciblé. **Les 9 à 13 tours précédemment annoncés n’étaient donc pas un coût intrinsèque du contenu.** Les autres couples incluent des bannières différentes de l’ancien diagnostic ; ils ne permettent pas d’attribuer chaque écart à la seule politique.

À Namar, l’allégement de condition réduit encore un peu le délai/blessures, mais l’objectif actuel est déjà rentable dans ces cas avec les bons pouvoirs ; cela ne justifie pas de l’aplanir. À Canaan, le direct corrigé gagne les cinq contre-épreuves, au tour régional moyen 2,6 ; Audience actuelle : 4,4 ; Audience allégée : 4,0. Ajouter les Gardes coûte aussi des tours et des vivres. Le cumul −8 fonctionne, mais ne garantit pas un bon investissement. Les moyennes sont des tours régionaux de sortie ; certains états commencent au tour 2, et non au début de Canaan.

Équipement offert, porteur effectif, retour en défausse, renouvellement de main et composition à l’entrée suivante sont conservés dans les traces. Les récompenses affichées sont distinguées des vivres effectivement appliqués et des vivres encore présents au départ. Aucune guérison de groupe n’a été convertie en gain gratuit.

**Décision : ne retenir aucune baisse des conditions exceptionnelles et aucune nouvelle récompense.** L’Audience reste à éprouver avec des humains et des politiques utilisant mieux les pouvoirs ; on ne peut plus défendre son équilibre à partir des seuls anciens contre-exemples, ni conclure à une domination universelle sans comparer davantage de compositions.

## 4. Gel de Rémat — variante retenue

Neuf états naturels juste avant une vague, même préfixe de commandes et même composition. Cible fragile → robuste, sans toucher fréquence, amplitude, protections ou danger local. Épuisements immédiats dus à cette vague : **6 → 4**. Le gel reste létal dans quatre cas ; les groupes à un seul membre fragile ne bénéficient pas magiquement d’une autre victime. Chaque variante est poursuivie jusqu’à Canaan ou défaite avec les commandes publiques.

Élargissement : 36 voyages candidats, quatre parcours × trois difficultés × trois profils, graine 42/watchers. Baselines appariées rejouées : 24 journaux rapide/prudent existants et les 12 nouveaux journaux opportunistes objectives.4 de la phase politique. Pas de matrice générale de 108 relancée. Douze journaux candidats en normal sont également comparés au moteur ordinaire avec snapshots et entrées protégées.

| Profil | Cible | Voyages | Victoires | Blessures de gel | Épuisements dus au gel | Pertes famine finales |
| --- | --- | --- | --- | --- | --- | --- |
| rapide | baseline | 12 | 5 | 15 | 13 | 88 |
| rapide | gel | 12 | 5 | 15 | 6 | 81 |
| prudent | baseline | 12 | 2 | 6 | 3 | 142 |
| prudent | gel | 12 | 2 | 4 | 1 | 142 |
| opportuniste | baseline | 12 | 2 | 6 | 5 | 144 |
| opportuniste | gel | 12 | 2 | 7 | 2 | 144 |

Les issues restent identiques, mais les épuisements dus au gel passent de 21 à 9, et les pertes de famine du rapide de 88 à 81. Il n’y a pas d’égalisation artificielle des profils : sur ce couple unique, le rapide reste devant. Aucun taux humain ni effet de bannière n’est déduit de ces effectifs.

Contre-exemples : le ciblage robuste ne maximise pas tous les résultats de santé. Les cas suivants finissent avec moins de PV :

- rapide, marsh/oasis, normal, 42/watchers : 36 → 26 PV, issue won dans les deux cas.
- opportuniste, marsh/ruins, normal, 42/watchers : 33 → 26 PV, issue won dans les deux cas.
- rapide, pass/ruins, normal, 42/watchers : 22 → 21 PV, issue won dans les deux cas.

**Décision : retenir le ciblage robuste**, comme réglage mesuré qui réduit le retrait immédiat des fragiles et maintient un danger réel. Cela ne constitue pas une déclaration d’équilibrage humain achevé.

## Vérifications et traçabilité

- Suite complète : **198/198** tests réussis. Contrôles de syntaxe réussis.
- 36 journaux candidats rejoués avec journey.10 de production : même phase, tours, vivres, PV, membres, équipement, pertes et seuil final ; entrées régionales enregistrées.
- Tests dédiés : cible robuste, groupe d’un seul membre restant vulnérable, soins/équipements et protections conservés, refus atomique des sauvegardes journey.9, prévision indépendante de l’ordre caché de pioche.
- UI isolée : Rémat en 1140/825/390 px, trois traces du gel dont mouvement réduit en 390 px, clic/glisser-déposer, reprise de sauvegarde et écran final ; zéro erreur JS/HTTP. Partie utilisateur préservée.
- Limites calculées : 0 dans les lots définitifs. Une limite serait classée séparément, sans faux blocage ni défaite.

Une première version des interventions laissait le prétendu « direct » choisir des secondaires et n’exploitait pas correctement les pouvoirs ciblés. Ses sorties sont conservées sous *-interventions1.json, mais ne fondent pas les décisions ci-dessus. Les lots définitifs indiquent « goal interventions.2 ». Les résultats défavorables aux hypothèses et les deux versions de prévision sont conservés.

Les scripts rebalance-*.mjs, les préfixes de commandes et les états hachés rendent les comparaisons reproductibles depuis les copies figées de journey.9. Le dossier app/work/objectives-rebalance-2026-10-29/ contient les sources expérimentales, résultats JSON, audit des protections, journaux et captures. Les anciens outils journey.9 refusent désormais de réécrire leurs preuves avec journey.10.

## Suite recommandée

Faire jouer Namar et l’Audience sans accompagnement : coût d’engagement compris, usage des pouvoirs, temps de repioche, raisons de renoncer. Tester Rémat sur la durée : la perte d’un fragile paraît-elle moins automatique sans rendre les décisions faciles ? L’avantage général de la vitesse reste à étudier ; ce lot n’a changé ni famine, ni consommation, ni seuil principal pour le masquer.

Avant un nouveau réglage de l’Audience, distinguer manque d’utilité de sa récompense et mauvaise utilisation des pouvoirs ; tester une seule hypothèse de récompense pertinente pour le final. Pour les soins inutilisables, une alternative devrait remplacer le gain, pas s’y ajouter gratuitement. Ces pistes restent non intégrées. Aucun contenu de campagne, antagoniste ni chantier narratif ajouté.
