# Refonte des objectifs — résultats du 29 octobre 2026

État : intégration journey.9 dans les sources web. Aucun nouveau ZIP Windows produit. Les anciennes archives et sauvegardes sont conservées. Les chiffres mesurent des politiques automatiques, pas des joueurs humains.

## Contrat livré

Les préparatifs sont facultatifs. Seuils initiaux : Namar 18, Sarel 16, Kédran 20, Tazir 19, Méren 20, Rémat 21, Canaan 22. Le tableau des sept dangers de la proposition est intégré, avec Tazir défini ci-dessous. Aucun seuil n’a été changé pour obtenir davantage de victoires.

Tazir : prochaine vague initiale à la fin du tour 2. À chaque vague, la prochaine est fixée au tour courant +2, ou +3 si Itinéraire est déjà acquis. Une acquisition entre deux vagues conserve l’échéance déjà annoncée. Une protection ne peut donc jamais avancer une vague ; compteur régional porté par le principal et conservé dans le rejeu.

Robuste/fragile = PV actuels ; égalité par identifiant de membre, ordre lexical stable. Chaque effet recalcule ses victimes parmi les membres encore engagés. Main, pioche, défausse et épuisés exclus. Bouclier, Veilleurs et Gardienne gardent leur portée existante sur le groupe concerné ; une interception reste sur le même objectif. Diversion et protection de lieu annulent uniquement une menace locale secondaire ; pas les coûts d’entrée ni les vagues du principal.

Affectation validée puis blessure d’entrée immédiate ; zéro PV retire aussitôt la contribution. Annuler une approche avant validation ne coûte rien ; les autres commandes sont interdites pendant la décision. Réussites de gauche à droite, blessures de raccourci avant gains, récompenses puis principal, puis dangers locaux et principal si échec. Victoire : pas de danger restant ni consommation. Aucun délai minimum ajouté.

57 secondaires ordinaires conservés par identifiant et retraités, plus sept exceptionnels : 64 secondaires et sept principaux. Quatre offres initiales, exceptionnel en quatrième position ; après réussite, remplacement ordinaire, réserve finie. Aucun renoncement à un exceptionnel vide ajouté. Toutes les alarmes, renforts secondaires et échéances régionales journey.8 sont retirés du voyage actif. Famine et récupération régionale inchangées.

Chaque secondaire ordinaire porte un gain dominant. Exceptions explicites : pont de Namar (Ouvrage sans protection locale + équipement Travail +1), Gardes de Canaan (Passage + réduction ponctuelle −2), exceptionnels composés. Les rencontres de Namar/Kédran/Méren/Canaan recrutent uniquement ; Sarel/Rémat soignent uniquement leur groupe ; Tazir propose une recrue. Les autels proposent seulement un soutien. Les soins n’excèdent pas les PV maximums et les points inutilisables sont perdus. Deux équipements exceptionnels exigent deux participants survivants distincts ; refus sans compensation. Audience et Gardes peuvent cumuler −8, sans effacer la croissance historique.

## Expériences exécutées

Référence journey.8 : copie isolée de src/, scripts/ et package.json avec manifeste SHA256 sous app/work/objectives-refactor-2026-10-29/reference/. Pas de comparaison causale journey.8/journey.9 : règles et décisions divergent.

Premier pilote exploratoire : 12 voyages, 2 victoires avant rétablissement du rôle recrutement des rencontres ; ce retrait trop large a été corrigé sans changer seuils/difficultés. Pilote corrigé objectives.1 : 12 voyages sur les quatre parcours et trois difficultés, graine 42/builders. Comparaison initiale : 108 voyages. Elle révélait zéro tentative exceptionnelle, défaut de politique qui exigeait une réussite avec la seule main courante. Version objectives.2 : investissement possible sur plusieurs tours, uniquement depuis la main visible et le groupe engagé. Nouveau pilote : 12 voyages, 5 victoires et 46 affectations exceptionnelles. Nouvelle comparaison de 108 justifiée par cette correction de la stratégie mesurée. Les deux matrices sont conservées séparément.

Comparaison finale : quatre parcours × trois difficultés × trois profils × (7/builders, 42/watchers, 113/conquerors). Même information autorisée : aucune lecture de l’ordre caché de pioche, de futurs tirages ni de soins secrets. Toutes les décisions passent par les commandes publiques. Chaque voyage est rejoué à état identique ; 36 voyages (un couple graine/bannière par profil/parcours/difficulté) sont aussi comparés au moteur avec snapshots et protection des entrées activés. Aucun cas en erreur ou limité par temps/actions.

| Profil | Voyages | Victoires | Tours moyens, toutes issues | Blessures (PV) | Épuisements | Pertes famine | Préparatifs |
|---|---:|---:|---:|---:|---:|---:|---:|
| rapide | 36 | 18 | 23.9 | 670 | 323 | 230 | 217 |
| prudent | 36 | 12 | 28.1 | 394 | 250 | 345 | 318 |
| opportuniste | 36 | 6 | 29.7 | 458 | 273 | 402 | 316 |

Ces sommes comparent des durées et nombres de régions différents ; elles ne constituent pas des taux de danger par tour. Les épuisements peuvent se répéter après récupération régionale. Les pertes sont définitives. Les fins « disappeared » suivent la famine ; « blocked » est une preuve du détecteur étroit, pas une limite de calcul.

| Profil | Normal, sur 12 | Difficile, sur 12 | Très difficile, sur 12 | Équipements reçus | Voyages avec tentative exceptionnelle |
|---|---:|---:|---:|---:|---:|
| rapide | 11 | 5 | 2 | 36 | 0 |
| prudent | 9 | 2 | 1 | 59 | 0 |
| opportuniste | 6 | 0 | 0 | 69 | 16 |

## Compromis observés et diagnostics

Le rapide gagne davantage et consomme moins de tours ; le prudent subit moins de blessures mais paie son attente en famine. Il n’y a pas de domination sur tous les états : sur Kédran/Méren, difficile, graine 7/builders, le prudent gagne en 27 tours tandis que le rapide disparaît en 25. L’opportuniste objectives.2 s’engage trop volontiers dans certains gros gains : 6 victoires contre 9 pour objectives.1, à politique de jeu ordinaire inchangée. Une récompense accessible ne garantit pas un investissement rentable.

| Région | Voyages avec tentative | Réussites exceptionnelles | Vivres réellement gagnés* | PV réellement soignés | Équipements reçus | Recrues | Seuil retiré |
|---|---:|---:|---:|---:|---:|---:|---:|
| salt-region | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| marsh | 8 | 8 | 22 | 12 | 0 | 0 | 0 |
| pass | 4 | 4 | 0 | 0 | 8 | 0 | 0 |
| oasis | 1 | 1 | 5 | 0 | 0 | 1 | 0 |
| ruins | 1 | 1 | 0 | 0 | 2 | 0 | 0 |
| highlands | 6 | 6 | 21 | 10 | 0 | 0 | 0 |
| canaan | 5 | 5 | 0 | 0 | 0 | 0 | 30 |

*Gains réellement appliqués entre accomplissement et remplacement, plafonds et éventuels talents inclus. Les journaux complets permettent de suivre ensuite consommation, défausse, repioche et équipement à l’entrée suivante ; les nombres ci-dessus ne promettent pas des ressources encore présentes à Canaan.

Namar n’est pas tenté par la politique générale. Diagnostic ciblé : neuf paires de sorties de première région (3 graines × 3 difficultés, builders), traversée directe face à investissement explicite, mêmes états de départ. L’exceptionnel réussit dans les neuf investissements : départ aux tours 9/12/13 contre tour 2 en direct, sans perte de famine dans ces cas. Au camp, graine 42 donne deux vivres de plus que le direct ; graines 7 et 113 trois de moins, à difficulté identique. Le gain nominal +6 est donc absorbé très différemment par l’attente et la repioche. Ce sont 18 sorties régionales ciblées, pas 18 nouveaux voyages complets.

Audience : cinq contre-épreuves depuis le même état naturel juste avant le premier engagement exceptionnel. Les commandes antérieures sont rejouées, puis le profil rapide refuse l’Audience. Résultats :
- marsh/oasis, normal, graine 7/builders : investissement won, tour régional 4, 10 vivres ; direct won, tour 3, 10 vivres.
- marsh/oasis, normal, graine 42/watchers : investissement lost, tour régional 12, 0 vivres ; direct won, tour 9, 0 vivres.
- marsh/ruins, normal, graine 42/watchers : investissement won, tour régional 5, 6 vivres ; direct won, tour 11, 0 vivres.
- pass/oasis, normal, graine 113/conquerors : investissement won, tour régional 11, 4 vivres ; direct won, tour 11, 3 vivres.
- pass/ruins, normal, graine 7/builders : investissement won, tour régional 13, 0 vivres ; direct won, tour 11, 2 vivres.

Sur Méren/normal/42, l’Audience fait gagner six tours ; sur Sarel/Tazir/normal/42, elle perd là où le direct gagne. La réduction −6 n’est donc ni toujours utile ni toujours dominée. Le cumul −8 est couvert par test comportemental ; le petit échantillon ne suffit pas à isoler son effet des équipements et de la composition. Les contrôles de porteurs empêchent de placer les deux équipements sur une même carte. Les soins effectivement utilisés figurent ci-dessus : leur gaspillage n’est pas converti en bonus caché.

## Ajustements retenus et travail suivant

Ajustements livrés : compte à rebours Tazir sans aggravation à l’acquisition ; suppression des anciennes sanctions ; rencontres de recrutement conservées avec un seul gain ; politique d’investissement corrigée et versionnée ; résumé compact des dangers, descriptions complètes et aide synchronisée. Aucune famille de paramètres numériques modifiée après la matrice : les contre-exemples ne justifient pas une hausse globale des blessures ou un retour aux préparatifs obligatoires.

À éprouver en priorité avec des testeurs : départ direct très rapide de Namar, lisibilité du coût immédiat, choix de protection sans viser systématiquement les deux, soins parfois perdus et coût de repioche de l’exceptionnel. Pour une prochaine politique automatique, ajouter une réserve de vivres prévisionnelle avant investissement plutôt que baisser arbitrairement tous les seuils exceptionnels. Un éventuel ajustement de Namar ou de l’Audience doit ensuite toucher une seule famille et reprendre les paires ciblées ci-dessus. Aucun renoncement, cinquième emplacement, bonus de campagne ou récompense de soin alternative ajouté sans arbitrage.

## Vérifications et limites

Suite complète : 189/189 tests après intégration ; vérifications complémentaires des événements et sauvegardes après enrichissement du journal consignées dans les preuves. Sauvegardes journey.8 refusées atomiquement et texte conservé ; fixtures anciennes préservées, nouvelles fixtures journey.9 ajoutées. Interface sur origine HTTP éphémère et profil neuf : clic, vrai geste pointeur de glisser-déposer, reprise inchangée, sept régions en 1140/825/390 px et fiches complètes ; traces de protection acquise, vague et cumul local, puis récompense exceptionnelle à deux offres, avec mouvement réduit en petit format. Les captures ont été inspectées. Aucun contrôle ne touche la partie utilisateur.

Les exceptionnels n’ont pas encore sept illustrations dédiées ; noms, ambiance et règles sont présents, assets validés inchangés. Pas de ZIP reconstruit ni de publication. Les simulations ne prouvent ni plaisir, ni compréhension, ni rétention, ni taux de victoire humains. Trois couples graine/bannière ne permettent pas d’isoler un effet de bannière. Aucune preuve exhaustive de blocage ni recherche optimale de stratégie.

## Reproduction et preuves

- node scripts/objectives-simulations.mjs --pilot : pilote objectives.2 ; sans option : matrice finale. --first-policy sélectionne objectives.1.
- node scripts/objectives-diagnostics.mjs : paires Namar et contre-épreuves Canaan.
- node scripts/objectives-replay-check.mjs : relecture des journaux finaux après les métadonnées de source.
- node scripts/objectives-ui-smoke.cjs : contrôles navigateur, module Playwright via CANAAN_PLAYWRIGHT_MODULE si nécessaire.
- app/work/objectives-refactor-2026-10-29/ : matrices JSON, synthèses, diagnostics, manifeste, journaux de tests et captures. Les preuves volumineuses restent dans work/ ignoré ; les règles et nouvelles fixtures sont dans les sources/tests.

## Diagnostics complémentaires sur les risques

Équipement : maximum trois porteurs équipés à une entrée régionale dans cette matrice ; aucune accumulation massive observée. Canaan : 57 voyages terminent dans cette région, dont 21 défaites ; seuil final maximum observé 40. Cela signale la pression d’une arrivée tardive, sans prouver que tout état à 40 soit irrattrapable.

Gel de Rémat : 75 blessures de vague observées, dont 71 sur une victime à 2 PV ou moins et 50 épuisements. Cette concentration confirme le risque annoncé pour les fragiles ; une hausse générale de ces dégâts serait prématurée. Les soins des exceptionnels de Sarel/Rémat sont souvent partiellement inutilisables (12 et 10 PV effectivement rendus dans les segments de récompense), sans compensation ajoutée.

Contrôles finaux : 189/189 pour la suite complète, 67/67 pour le lot complémentaire après métadonnées, 16/16 pour les scénarios propres à la refonte après la dernière retouche de test, syntaxe de 181 modules. Relecture finale des 108 journaux : mêmes phase, tour, vivres, PV, pertes et seuil. UI finale : 21 vues complètes, six traces intégrées, écran final et zéro erreur JS/HTTP.
