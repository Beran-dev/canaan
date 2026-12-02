# Plan de développement — refonte des objectifs

Date : 29 octobre 2026. Document de transmission à une nouvelle conversation. Demande : développer la refonte discutée, puis effectuer des simulations une fois l’ensemble en place. Ce plan n’implémente rien et ne lance aucune simulation.

## Reprise et références

Lire AGENTS.md, plans/etat_actuel.md, les priorités de TODO.md, puis :

- design/refonte-objectifs-2026-10-29.md : proposition complète, exceptionnels et relecture critique ; les chiffres restent des hypothèses.
- design/dangers-principaux-2026-10-28.md : compromis et décisions structurantes.
- app/ARCHITECTURE.md et les sections utiles de design/regles-v2.md / design/diversite-et-adversite.md : comportement actuellement livré.

Code actif : app/. Version client actuellement 0.4.4, règles journey.8 ; les sources incluent des relectures narratives non présentes dans ce ZIP. Vérifier l’état réel à la reprise. Nombreux fichiers modifiés ou non suivis : préserver le travail, ne pas réinitialiser ni reconstruire l’app depuis zéro. Pas de changement dans prototype/, pas de retouche des assets validés nécessaire à cette mission. Aucune délégation implicite.

## Résultat attendu

Un voyage complet de cinq étapes, sept régions et quatre parcours, avec :

1. Principaux aux dangers régionaux distincts : coût immédiat d’affectation, danger global/local et/ou seuil croissant.
2. Préparatifs facultatifs protecteurs, selon la direction accueillie favorablement ; remplacer explicitement les deux prérequis obligatoires actuels après verrouillage du contrat.
3. Secondaires ordinaires à bénéfice clair et danger strictement local.
4. Un exceptionnel facultatif, difficile et fortement récompensé par région.
5. Interface permettant de décider entre vitesse, prudence et investissement.
6. Sauvegarde/rejeu versionnés, tests, UI vérifiée et rapport de simulations comparatives après intégration complète.

Le travail ne s’arrête pas à une région de démonstration ni à quelques exemples de catalogue.

## Invariants

Blessures dues aux dangers : membres vivants engagés sur les objectifs du plateau uniquement. Main, pioche et défausse exclues ; une interception ne doit pas contourner cette portée. La famine garde son traitement distinct, ses pertes définitives 1/2/4, sans annonce des victimes, et son compteur remis à zéro seulement au changement de région.

Secondaires résolus de gauche à droite, récompenses successives, puis vérification du principal ; si réussite, pas de dangers restants ni de consommation. Ne pas imposer deux résolutions au principal. Coûts d’entrée déjà payés non annulés. Préparatifs acquis pendant la résolution applicables aux effets suivants du même tour, sans rétroactivité. Affectations irréversibles, aucun plafond de participants.

Blessures et équipements persistants. Renforcements régionaux et pouvoirs épuisés récupérés selon les transitions existantes. Membres d’un secondaire réussi en défausse, pas immédiatement disponibles pour le principal. Main renouvelée à cinq avant les récupérations de résolution ; offres en cartes, refus possible, aucun acquittement de gain automatique. Aucun bonus permanent de campagne ajouté.

Modules ES natifs, moteur déterministe sans DOM/audio, UI sans mutation moteur, conservation via state.cardCount incluant burned. Préserver la partie utilisateur et les anciennes archives.

## Lot 0 — fixer le contrat et le point de comparaison

Livrable : une courte spécification actualisée dans le document de refonte, distinguant décisions, hypothèses et variantes écartées.

- Confirmer dans le contrat l’abandon des préparatifs obligatoires : direction approuvée dans l’échange, mais aucune traduction moteur encore faite. Ne pas redemander une autorisation générale ; demander un arbitrage ciblé seulement si nécessaire pour résoudre une contradiction de règle.
- Choisir la variante de Tazir : une protection ne peut jamais avancer le prochain danger. Écrire le compteur, la fréquence et l’effet d’une acquisition tardive.
- Fixer robuste/fragile = PV actuels, égalités déterministes ; cibler/recalculer au moment de chaque effet, pas sur une liste périmée.
- Fixer ce que couvrent protections, interceptions et Diversion : ne pas élargir silencieusement les outils locaux aux effets globaux ou aux coûts d’entrée.
- Fixer quatre emplacements initiaux : protections utiles, ravitaillement, exceptionnel. L’éventuel renoncement à un exceptionnel vide reste une suggestion non validée ; l’omettre du premier lot est possible. Jamais de repli après engagement.
- Compléter les 57 secondaires : conserver, modifier, remplacer ou retirer chacun ; préciser les sept exceptionnels ajoutés ou substitués et donc le nombre final du catalogue. Pas d’ajout de cartes implicite.
- Examiner la récompense des soins si le groupe est intact, le coût réel de l’Audience de Canaan, le cumul −8 avec les Gardes, les deux équipements et leurs porteurs.
- Établir la liste des anciennes échéances/alertes à retirer, conserver ou convertir. Ne pas empiler les nouveaux dangers sur les anciennes sanctions.
- Relever un point de référence journey.8 reproductible avant les changements de règles : révision disponible ou manifeste des fichiers et copie de test isolée des sources nécessaires si non suivies. Ne pas dépendre d’un futur état Git supposé propre. Conserver graines, options, version des profils et mesures ; pas de matrice générale à ce stade.

## Lot 1 — primitives déterministes et règles versionnées

Responsabilités à examiner : app/src/domain/v2/commands.js, effects/cards.js, effects/turn.js, region/diversity.js, region/encounters.js, region/journey.js, conditions.js, modifiers.js et application/v2/JourneySession.js. Lire les modules réels avant de choisir les modifications ; pas de refonte générique inutile.

- Modéliser les dangers dans le contenu : déclencheur, portée/cible, fréquence, amplitude, plafonds et atténuation par préparatif. Séparer les coûts d’entrée des menaces de fin de tour.
- Affectation validée puis effet immédiat, protections et éventuelle décision d’interception, épuisement et mise à jour de contribution avant toute action suivante. Une offre d’approche annulée n’inflige pas le coût ; une affectation confirmée reste irréversible, même en cas d’épuisement.
- Ne pas permettre d’affecter à nouveau le même membre pendant une décision suspendue. Préserver l’atomicité/rejeu des commandes et les gardes d’interface.
- Exécuter dangers globaux/locaux dans l’ordre spécifié, avec cibles admissibles encore présentes. Un groupe vide ne prend rien. Réussir un secondaire ne laisse pas ses anciens participants comme cibles du plateau.
- Enregistrer les hausses acquises et périodicités ; une protection agit sur l’avenir, pas sur l’historique. Réinitialisation régionale déterministe.
- Implémenter les gains exceptionnels avec les primitives existantes si possible ; porteurs distincts admissibles, offres facultatives, soins non gaspillés transformés en rien par défaut, recrutements en défausse.
- Attribuer une nouvelle version de règles (journey.9 si toujours disponible à la reprise). Refuser les sauvegardes incompatibles et conserver leur texte ; pas de migration silencieuse ni suppression des fixtures journey.8.

Validation ciblée avant extension du contenu : tests de portée, affectation/protection/épuisement, ordre, périodicité et sérialisation. Une petite verticale Namar/Kédran/Canaan peut servir à déboguer, mais le lot final couvre toutes les régions.

## Lot 2 — catalogue complet et équilibre initial

Fichiers principaux : app/src/content/v2/journey.js, salt-region.js, expedition-diversity.js, balance.js, noms et textes de présentation associés.

- Intégrer les sept principaux du tableau de refonte, avec les corrections du lot 0. Les seuils 18/16/20/19/20/21/22 sont des valeurs de départ, pas des cibles intangibles.
- Définir chaque secondaire ordinaire et les sept exceptionnels : conditions simultanées, portée et fréquence de danger, gains, ordre des offres, tags et liens aux préparatifs.
- Rendre l’offre initiale et les remplacements déterministes ; quatre secondaires maximum, réserve finie, un seul exceptionnel par région, pas de boucle de gain.
- Retirer les anciennes conditions préparatoires et sanctions incompatibles ; vérifier les alternatives et l’utilité des trois catégories de préparatif région par région.
- Compléter les noms/ambiance requis sans renommer silencieusement un lieu ou réutiliser une illustration contradictoire. Réutiliser les assets compatibles ; documenter un éventuel besoin artistique au lieu d’en faire un préalable à toute simulation.

Critère de sortie : toutes les régions jouables par le moteur, catalogue vérifié sans ancien danger frappant les piles ni alarme secondaire globale ; principales récompenses et préparatifs accessibles selon l’offre prévue.

## Lot 3 — lisibilité, interactions et bilan

Examiner ui/v2/ObjectivePreview.js, ObjectiveSignals.js, ObjectiveThresholds.js, RollObjective.js, RegionBoard.js, pressure.js, presenters.js, DetailSheets.js, RegionEffects.js, V2App.js et les styles concernés.

- Distinguer « À l’affectation », « Sur cet objectif », « Sur le plateau », « Prochaine aggravation » selon le contenu réel, sans afficher des rubriques vides.
- Montrer le seuil courant, sa prochaine hausse, les protections gagnées et ce qu’un préparatif changerait. Afficher les coûts d’entrée avant engagement, sans modal de confirmation systématique.
- Vérifier clic et glisser-déposer, approches et interceptions, blocage des doubles actions, animations séquentielles et réduit-mouvement. Aucun déplacement/redimensionnement du plateau pour annoncer un danger.
- Exceptionnel distinct visuellement mais lisible avec les quatre objectifs. Détails complets des conditions, récompenses et porteurs admissibles ; gains automatiques sans acquittement, offres via cartes.
- Bilan/journal : attribuer chaque blessure, protection et hausse à sa source ; conserver le détail des décisions pour comprendre les défaites et préparer les diagnostics de simulation.

Contrôle navigateur isolé en 1140/825/390 px : entrée blessante, préparation acquise ce tour, menace globale, cumul local, récompense exceptionnelle, reprise et fin de voyage. Ne pas utiliser la sauvegarde utilisateur ni présumer un serveur actif.

## Lot 4 — tests de la refonte intégrée

Ajouter des tests de comportements réels dans app/tests/v2/ ; ne pas dupliquer les tables de contenu comme seule preuve.

Cas indispensables :

- Membre en main/pioche/défausse jamais blessé par un danger du plateau, même via interception ; victime encore engagée au moment de l’effet.
- Blessure d’entrée même si victoire au tour courant ; coût évité seulement si protection déjà acquise. Épuisement immédiat et affectation irréversible.
- Coût d’une approche confirmé une seule fois ; abandon avant validation sans effet. Décision suspendue puis reprise sans double coût.
- Réussite secondaire et récompenses avant vérification du principal ; pas de danger de fin de tour après victoire ; aucune attente obligatoire ajoutée.
- Acquisition tardive d’un préparatif, aucune hausse rétroactivement retirée, protection ne rapprochant pas une vague, périodes réinitialisées uniquement au bon moment.
- Groupe vide, égalités, robuste/fragile, protections et cumul global/local.
- Exceptionnel unique, quatre emplacements maximum, réserve finie, soins plafonnés, porteurs distincts, recrues en défausse, réduction de seuil et cumul final.
- Sauvegarde/restauration pendant une décision et après un danger, rejeu à état identique, conservation des anciennes sauvegardes et cardCount avec burned.
- Détecteur de blocage conservateur : pouvoir/protection non analysé = indéterminé, pas faux game over. Seuil croissant pris en compte si une preuve de blocage est émise.

Après les tests ciblés, exécuter la suite complète une fois pour cette modification transversale et corriger les régressions. Ne pas répéter toute la suite sans changement ou échec nouveau.

## Lot 5 — simulations obligatoires après intégration

Cette phase fait partie du livrable demandé. Ne pas conclure après les tests unitaires et ne pas annoncer de victoire humaine à partir des bots.

### Outillage à réutiliser et adapter

Examiner app/scripts/simulate-journey.mjs, diversity-simulations.mjs et scripts/lib/player-profiles.mjs, v2-policy.mjs, simulation-difficulties.mjs. Les anciens profils peuvent supposer deux préparatifs obligatoires : les corriger avant de mesurer. diversity-simulations.mjs est actuellement borné à 12 cas, deux branches et une bannière ; il ne couvre pas automatiquement les quatre parcours.

Prévoir un pilote paramétrable dédié (par exemple scripts/objectives-simulations.mjs, à créer), un répertoire de preuves neuf app/work/objectives-refactor-<date>/ et des sorties JSON + synthèse Markdown. Ne pas écraser les preuves historiques. Tous les scripts passent par les mêmes commandes publiques que le joueur ; aucun réglage secret, soin ou pioche ajoutés pour le bot.

### Profils comparables

- Rapide : viser le principal dès que viable, minimum de préparation, renoncer aux exceptionnels.
- Prudent : rechercher les protections pertinentes avant de traverser, sans attendre indéfiniment une préparation inaccessible.
- Opportuniste : arbitrer préparatif, ravitaillement et exceptionnel selon ressources/risques ; accepter de renoncer aux gros gains.

Même connaissance autorisée pour les trois : pas d’ordre caché de pioche ou de futurs tirages inspecté. Versionner les profils ; une erreur de politique ou une limite de calcul n’est pas une défaite stratégique.

### Progression de la campagne de simulation

1. Pilote de 12 voyages : quatre parcours × trois difficultés, même graine 42 et bannière builders, profil opportuniste. Vérifier terminaison, légalité des commandes, événements et rejeu. Corriger le moteur et/ou le pilote avant tout agrégat.
2. Comparaison initiale de 108 voyages : quatre parcours × trois difficultés × trois profils × trois couples graine/bannière identiques entre profils. Couples proposés : (7, builders), (42, watchers), (113, conquerors). Ce plan croise peu de graines par bannière : ne pas attribuer un écart à une bannière en particulier.
3. Sur un échantillon de chaque profil/parcours, rejouer les commandes avec le moteur ordinaire et comparer l’état final. Si les options rapides désactivent des protections de test, prouver qu’elles ne changent pas les règles.
4. Diagnostic ciblé des cas extrêmes : défaites rapides, accumulation excessive d’équipement, exceptionnels jamais tentés/toujours choisis, préparation totale dominante, seuil de Canaan irrattrapable, blessures concentrées sur fragiles. Ajouter des cas seulement pour répondre aux questions révélées.
5. Si utile, comparaison au point de référence journey.8 conservé : options/graines/parcours appariés, profils compatibles documentés. Des tirages peuvent diverger après des commandes différentes ; mêmes graines ne signifient pas mêmes expériences ni preuve causale isolant chaque mécanisme.

Annoncer le périmètre et l’intérêt de la matrice avant son lancement dans la nouvelle conversation, sans estimation inventée de crédits. Pas de matrice supplémentaire de centaines de parties par réflexe. Si le pilote prouve un coût de calcul excessif, ajuster explicitement le budget d’expériences et consigner la couverture réellement exécutée ; ne pas prétendre avoir fait les 108 cas.

### Mesures et critères d’analyse

Par voyage et par région : graine, difficulté, bannière, parcours, version de règles/profil, commandes, issue, tours, influence/seuil et hausses, vivres entrée/sortie, blessures par source, épuisés et pertes définitives distingués, préparatifs obtenus et moment, secondaires tentés/réussis, exceptionnel tenté/réussi/ignoré, récompense effectivement utilisable, équipement et composition à l’étape suivante.

Classer séparément : victoire, défaite famine/disparition/épuisement, blocage prouvé, situation indéterminée, limite d’actions/temps et erreur de simulation. Une limite de 300 ou 500 commandes n’est pas une preuve de blocage.

Le rapport doit dire où chaque profil gagne du temps ou préserve des forces, et si l’un domine partout. Pas de taux de victoire cible arbitraire. Avec peu de cas, fournir les effectifs et cas représentatifs ; ne pas en déduire des taux humains. Une récompense doit être mesurée après consommation, soins réellement utilisables et repioche, pas seulement à sa valeur nominale.

### Ajustements

Modifier une famille de paramètres à la fois, expliquer le problème visé, rejouer d’abord les cas concernés puis un sous-ensemble stable des quatre parcours. Une nouvelle matrice complète n’est justifiée que par une modification transversale ou un doute non résolu. Documenter valeurs avant/après, hypothèse et résultats ; pas de chasse à un taux de victoire flatteur.

## Lot 6 — livraison et passation

Actualiser design/regles-v2.md, design/diversite-et-adversite.md (marquer les sections remplacées), le document de refonte, app/ARCHITECTURE.md, plans/etat_actuel.md et TODO.md. Consigner uniquement les preuves utiles dans plans/region_v2_livraison.md.

Le résultat à livrer inclut le rapport de simulations et ses limites, les règles effectivement retenues et le travail restant pour les testeurs humains. Si une distribution Windows est produite, utiliser une nouvelle version client et un dossier out/ distinct ; préserver les anciennes archives, vérifier le paquet contre les sources et faire un smoke test de l’exécutable avec profil isolé. Ne pas remplacer la partie utilisateur, publier ou faire un commit global sans demande.

### Définition de terminé

- Les sept régions et le catalogue secondaire complet utilisent les nouvelles règles ; pas de mélange involontaire avec les anciennes sanctions.
- Stratégies rapide/prudente/opportuniste réellement exécutables ; exceptionnels facultatifs, récompenses utiles et pas de boucle de farm.
- Tests comportementaux et suite appropriée passent, UI isolée vérifiée, sauvegarde/rejeu corrects et versionnés.
- Simulations post-intégration réellement exécutées, diagnostics et ajustements consignés, limites clairement rapportées.
- Documents de reprise à jour ; aucune promesse de plaisir ou d’équilibrage humain sans parties humaines.

## Message à transmettre à la prochaine conversation

> Développe la refonte des objectifs en suivant plans/dev-refonte-objectifs-2026-10-29.md et design/refonte-objectifs-2026-10-29.md. Préserve les décisions utilisateur, le travail local et les règles d’engagement/résolution. Commence par fixer le contrat encore ambigu, puis implémente les sept régions, les secondaires et un exceptionnel par région, avec UI et sauvegarde/rejeu versionnés. Une fois la refonte intégrée et vérifiée, exécute les simulations comparatives prévues, analyse les compromis entre vitesse, prudence et gros gains, puis ajuste les valeurs si les résultats le justifient. Va jusqu’au rapport et à la documentation de livraison, sans t’arrêter au prototype partiel. Annonce le périmètre avant les simulations importantes.
