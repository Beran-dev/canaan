## Mise en œuvre — 30 octobre 2026

Intégrée en journey.11 : [résultats et limites](../plans/personnalite-regions-resultats-2026-10-30.md). Sarel/Tazir/Méren ajustés ; autres régions conservées après contrôles. Les deux propositions testées à Canaan sont rejetées. La direction ci-dessous reste la référence, corrigée par l’arbitrage équipement/influence en fin de document.

# Personnalité stratégique des régions — direction pour la mise à jour

Décision du porteur du projet, 29 octobre 2026, après les simulations et le premier rééquilibrage. Base actuelle à vérifier avant développement : journey.10, décrite dans [le rapport de rééquilibrage](../plans/reequilibrage-objectifs-resultats-2026-10-29.md). Cette note fixe une direction ; elle ne prétend pas que les comportements décrits sont déjà obtenus et ne prescrit pas de nouvelles valeurs numériques.

## Principe retenu

**Ne pas chercher à équilibrer les trois styles dans chaque région. Donner à chacun des régions où il excelle et des raisons de changer d’approche ailleurs.**

Les régions favorisent certaines décisions, sans imposer une classe de joueur ou rendre une seule stratégie viable. Le joueur choisit selon sa caravane : blessures, vivres, spécialistes, équipements et épreuves restantes. Un joueur rapide peut rechercher un lieu de récupération ; un joueur prudent peut forcer un passage s’il dispose des forces adaptées.

La personnalité doit d’abord être vécue dans les règles. Le texte, les noms et les illustrations l’expriment ensuite, sans compenser un bénéfice stratégique absent. Pas de réécriture narrative ou de renommage global dans cette mise à jour ; la passe éditoriale complète reste prévue après stabilisation du gameplay.

## Les sept personnalités

| Région | Identité | Promesse faite au joueur | Conséquences de conception à étudier |
| --- | --- | --- | --- |
| Namar | Traverser sans s’attarder | « Je peux partir tôt ; le convoi vaut surtout le détour si j’ai déjà les moyens de le prendre. » | Assumer une ouverture rapide accessible. L’exceptionnel est une occasion de composition, pas une étape attendue de chaque partie. Ne pas rallonger artificiellement l’introduction pour égaliser les profils. |
| Sarel | Sécuriser le terrain | « Un premier effort de préparation peut rendre les tours suivants profitables. » | Les protections doivent arriver assez tôt et servir assez longtemps. Après protection, les occasions utiles et leur coût doivent justifier une poursuite mesurée du séjour ; rester exposé à la consommation. |
| Kédran | Accepter le prix du passage | « Une caravane solide peut forcer ; des blessés peuvent justifier un ouvrage. » | Préserver deux voies crédibles : passage brutal et rapide, ou effort technique qui épargne les membres. Comparer les forces réellement conservées à la sortie, pas seulement le nombre de tours. |
| Tazir | Reconstituer ses forces | « C’est peut-être ma meilleure occasion de réparer la caravane. » | Eau, soins et recrutement doivent produire un redressement réel après coûts et repioche. Une halte mesurée doit être utile à une caravane éprouvée, sans boucle de gain ou séjour indéfiniment rentable. |
| Méren | Investir dans la suite | « Ce détour doit servir mes spécialistes et les épreuves restantes. » | Équipements et savoirs durables, rentables pour certaines compositions. Vérifier leur usage à Rémat et Canaan ; un équipement +2 dans un domaine apporte aussi +2 d’influence générale, sans satisfaire les exigences des autres domaines. L’ensevelissement conserve une limite temporelle. |
| Rémat | Tenir avec ce qu’on a construit | « La montagne éprouve mes choix précédents ; j’emploie mes forces avec soin. » | Valoriser protections, membres préservés et équipements antérieurs. Peu d’investissements longs nouveaux. Ne pas rétablir le ciblage global du plus fragile abandonné dans journey.10 ; distinguer ce gel de l’éventuel danger local exceptionnel. |
| Canaan | Saisir le moment d’agir | « Je prépare une ouverture précise, puis j’y engage mes forces. » | L’attente aggrave la situation. Les secondaires doivent aider le final à temps, pas promettre seulement une utilité après la victoire. L’Audience doit être comparée à l’engagement direct des mêmes ressources et à son délai de repioche. |

## Les bifurcations doivent devenir lisibles

- **Sarel ou Kédran** : sécuriser une traversée et exploiter le répit, ou accepter une épreuve plus brutale. Ne pas réduire ce choix à « facile/difficile ».
- **Tazir ou Méren** : restaurer la caravane, ou développer son potentiel. Les deux routes doivent rester viables avec plusieurs compositions ; aucune obligation de rencontrer une région absente du parcours.
- **Rémat puis Canaan** : éprouver la préparation antérieure, puis choisir la fenêtre du dernier engagement.

La carte et les choix de route doivent annoncer ces bénéfices et coûts avec des termes concrets correspondant aux règles effectivement intégrées. Ne pas promettre une récupération que les simulations ne retrouvent pas.

## Consignes de développement

1. Repartir du code et du rapport journey.10, pas des premières tables de journey.9. Préserver les variantes rejetées comme preuves : ne pas les réintroduire automatiquement.
2. Identifier, région par région, l’écart entre comportement observé et promesse ci-dessus. Priorité aux vrais bénéfices de Sarel/Tazir/Méren, sans pénaliser automatiquement Namar ou la vitesse.
3. Choisir une famille de changements à la fois : accès aux protections, occasions de récupération, gains durables ou aides immédiatement exploitables au final. Consigner hypothèse et paramètres avant/après.
4. Conserver les préparatifs facultatifs, l’ordre de résolution, les engagements irréversibles, la réserve finie, quatre secondaires visibles et un exceptionnel facultatif par région. Blessures de danger sur le plateau seulement ; dangers des secondaires strictement locaux. Aucune attente obligatoire au principal.
5. Ne pas modifier la famine pour résoudre silencieusement un problème de contenu régional. Tout changement de ce principe demande un arbitrage. Aucun antagoniste de campagne à ajouter à ce lot.
6. Afficher les conditions et gains réels ; adapter les présentations de route seulement aux variantes retenues. Conserver les IDs, respecter la sauvegarde/rejeu et versionner les règles si nécessaire.

## Simulations pour vérifier les personnalités

Reprendre les profils et diagnostics récents, en séparant les erreurs de politique du contenu. Pas de lecture cachée des tirages et pas de taux humains déduits des bots.

Comparer depuis des états régionaux appariés :

- À Namar, départ direct contre investissement déjà accessible ou demandant plusieurs tours.
- À Sarel/Kédran, caravane solide contre caravane blessée ; direct, une protection et préparation plus complète.
- À Tazir/Méren, caravane à restaurer contre caravane suffisamment saine mais spécialisée ; sortie et état à Rémat puis Canaan.
- À Rémat, mêmes forces d’entrée et protections différentes, en distinguant effet des règles et équipement déjà acquis.
- À Canaan, aide secondaire immédiate contre engagement direct, avec et sans croissance atténuée.

Un état blessé ou spécialisé fabriqué pour un diagnostic doit être identifié comme tel et vérifié admissible ; confirmer ensuite les conclusions sur de vrais états issus de voyages complets. Les états de Méren et Tazir ne sont pas nécessairement identiques après des parcours différents : utiliser un point commun avant bifurcation pour comparer le choix de route.

Mesurer tours, vivres nets, soins réellement rendus, blessures, épuisements, pertes de famine, repioche, équipement effectivement employé, seuil et issue aux étapes suivantes. Le succès recherché n’est pas une égalité des trois profils partout : ce sont des avantages régionaux observables, conditionnels et compréhensibles, sans ordre de route universellement dominant.

Commencer par les cas révélateurs puis un ensemble stable des quatre parcours et trois difficultés. Annoncer le périmètre avant une matrice importante ; élargir seulement si un doute ou un changement transversal le justifie. Tests ciblés et rejeux pour les comportements modifiés, vérification UI si les annonces changent. Les essais humains restent nécessaires pour valider la lecture du choix et son intérêt.

## Transmission courte

> Mets à jour la personnalité stratégique des régions en suivant design/personnalite-regions-2026-10-29.md. Pars du rééquilibrage journey.10 et de ses preuves, pas des anciennes hypothèses. Donne des bénéfices réellement exploitables à la prudence et à l’investissement dans les régions qui leur correspondent, sans chercher trois taux de victoire égaux partout. Préserve les règles validées et compare les situations régionales puis les quatre parcours avec des simulations adaptées. Documente variantes, résultats et limites.

Cadrage uniquement dans cette conversation : aucune règle, valeur, interface ou sauvegarde modifiée, aucune simulation lancée.

## Arbitrage du design — 30 octobre 2026

Conserver le calcul actuel : +2 Travail apporte aussi +2 d’influence générale. La spécialisation reste déterminante pour les conditions Science ou Guerre. La consigne précédente qui excluait implicitement ces bonus de l’influence était incorrecte et est corrigée. Les renforcements temporaires restent inchangés.
