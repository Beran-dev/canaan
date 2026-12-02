Exécuté le 29 octobre 2026 : [rapport et décision journey.10](reequilibrage-objectifs-resultats-2026-10-29.md). Le texte ci-dessous conserve la consigne initiale ; sa dernière phrase « aucun réglage exécuté dans cette conversation » décrit sa rédaction, pas l’état actuel.

# Consigne aux développeurs — rééquilibrage des objectifs journey.9

29 octobre 2026. Suite au [rapport de simulations](refonte-objectifs-resultats-2026-10-29.md) et à sa discussion avec le porteur du projet. Référence du contenu : [catalogue actif](../design/catalogue-objectifs-journey9-2026-10-29.md).

## Objectif de conception

Préserver trois choix réellement utiles selon la situation : traverser vite, préparer une protection, investir dans un gain exceptionnel. **Se préparer coûte du temps ; se précipiter coûte des forces.** La prudence doit acheter un avantage suffisamment fréquent et identifiable ; elle ne doit pas devenir systématiquement optimale, ni la vitesse être punie pour rétablir artificiellement trois taux de victoire égaux.

## Diagnostic de départ : indices, pas certitudes humaines

La dernière matrice donne 18/36 victoires au rapide, 12/36 au prudent, 6/36 à l’opportuniste. Les profils ne sont pas des joueurs humains, et les agrégats couvrent des durées différentes.

- Namar : sortie directe au tour 2 contre tours 9 à 13 après convoi ; selon la graine, les vivres au camp ne gagnent que deux unités ou en perdent trois. Le coût réel du délai peut absorber la récompense.
- Protections : vérifier combien de dangers elles évitent effectivement entre leur acquisition et le départ, pas seulement leur effet théorique.
- Exceptionnels : 25 réussites sur 16 voyages les tentant ne prouvent pas leur rentabilité ; les participants rejoignent la défausse et doivent être repiochés.
- Rémat : 50 des 75 blessures de vague observées provoquent un épuisement. Le ciblage des fragiles peut rendre un petit dégât très sévère.
- Audience : un contre-exemple économise six tours, un autre transforme une victoire directe en défaite. Préserver cette diversité de cas dans le diagnostic.

## Règles à préserver

Préparatifs facultatifs, engagements irréversibles, ordre de résolution actuel, aucune tenue obligatoire du principal. Toutes les blessures de danger limitées aux membres encore engagés sur le plateau, interceptions comprises ; dangers des secondaires strictement locaux. Récompenses/protections acquises pendant la résolution applicables aux effets suivants, sans annuler les coûts passés.

Conserver les cinq étapes, sept régions, quatre parcours, quatre secondaires visibles, la réserve finie et l’exceptionnel facultatif unique. Pas de membre réaffectable immédiatement après la réussite d’un secondaire. Ne pas rendre implicitement les bonus de domaines équivalents à de l’influence générale.

**Ne pas modifier simultanément famine, consommation, seuils et récompenses.** Le rôle du temps doit d’abord être compris sur des cas appariés. Les règles de famine validées restent la référence ; tout changement de ce principe demande un arbitrage explicite. Pas de nouvelle campagne, d’antagoniste ou de refonte narrative à inclure dans ce lot.

## Travail demandé, dans l’ordre

### 1. Séparer erreurs de politique et problèmes de contenu

Reprendre les cas sources conservés sous app/work/objectives-refactor-2026-10-29/ et vérifier leurs chemins actuels. Ne pas écraser les preuves. Figer règles et version des profils pour chaque expérience.

Améliorer d’abord, si nécessaire, l’anticipation des vivres du bot opportuniste : consommation et coût d’engagement estimables depuis l’information visible, sans accès à l’ordre caché de pioche. Une correction du bot se mesure à règles constantes avant d’être combinée à un réglage du contenu. Documenter ses limites et raisons de renoncer à un investissement.

### 2. Examiner le temps d’accès aux protections

Pour les cas sélectionnés, comparer direct, une protection pertinente et plusieurs protections. Mesurer : tours avant protection, coût en membres/PV/vivres, dangers effectivement évités, tours restant dans la région et état à la suivante.

Première piste : rendre certaines protections plus accessibles ou mieux situées dans les offres, plutôt que renforcer d’emblée toutes leurs puissances. Tester une condition ou une voie d’accès à la fois. Garder les seuils du principal constants pendant cet essai. Une protection n’est pas tenue d’être utile dans toutes les situations.

### 3. Revoir la rentabilité des exceptionnels

Commencer par Namar et les cinq états de contre-épreuve Audience. Comparer depuis le même état moteur avant tout engagement, avec les mêmes options et règles. Les trajectoires de tirage peuvent diverger ensuite : ne pas présenter l’appariement comme une reproduction de tous les événements futurs.

Distinguer gain affiché et gain utile : vivres conservés après attente/consommation/capacité, soins réellement utilisables, porteurs admissibles, contribution des équipements aux épreuves suivantes, délai de repioche et forces immobilisées.

Pistes à tester séparément : condition exceptionnelle moins longue à atteindre ; récompense mieux adaptée au moment du voyage ; alternative de récompense si les soins sont inutilisables. Une alternative ne doit pas devenir un supplément gratuit. Ne pas augmenter toutes les récompenses ni garantir qu’un exceptionnel soit rentable pour chaque caravane.

À Canaan, comparer l’Audience à l’affectation directe des mêmes ressources au principal, avec et sans réduction des Gardes. Une récompense utile à la suite d’un voyage terminé n’est pas suffisante pour le final.

### 4. Faire un essai indépendant sur le gel de Rémat

Sur des états appariés, mesurer PV avant/après vague, nombre d’épuisements, taille des groupes, protections disponibles et capacité à continuer. Tester d’abord une seule modification : cible plus robuste OU fréquence moindre, pas les deux ensemble. Ces variantes sont des hypothèses à comparer, pas des règles déjà décidées.

Conserver des cas où le gel demeure dangereux ; chercher si la sanction laisse encore une décision stratégique plutôt qu’un retrait quasi automatique des fragiles.

### 5. Élargir seulement après les diagnostics

Après chaque variante : tests comportementaux concernés, rejeu, puis mêmes cas de simulation. Conserver aussi les échecs et résultats défavorables à l’hypothèse.

Ensuite utiliser un petit ensemble stable couvrant les quatre parcours et trois difficultés avec les profils pertinents. Annoncer le nombre de voyages et la question posée avant lancement. Refaire une matrice générale uniquement si les changements transversaux ou les résultats la justifient, pas par réflexe.

Recueillir des essais humains sur Namar/Audience, compréhension des coûts et ressenti du délai avant de déclarer les valeurs équilibrées. Distinguer un réglage expérimental d’une valeur retenue pour production.

## Mesures minimales et compte rendu

Pour chaque cas : identifiant de l’état initial, graine/options, parcours/difficulté, version règles/profil, stratégie, variante, séquence de commandes, issue et causes. Relever tours, vivres, blessures par source, épuisements, pertes définitives de famine séparées, protections et moment, récompenses nominales/effectives, composition et équipement à l’entrée régionale suivante.

Un arrêt sur limite de calcul n’est pas une défaite ni un blocage prouvé. Un blocage indéterminé ne doit pas déclencher un faux game over. Ne pas comparer des sommes de blessures comme des risques par tour sans normalisation.

Livrer un rapport court par famille : problème visé, paramètre avant/après, états comparés, résultats, contre-exemples, décision recommandée et limites. Ne pas choisir une variante uniquement pour améliorer le taux global ; chercher des situations lisibles où chaque approche apporte un avantage.

Toute modification incompatible doit versionner les règles et préserver les anciennes sauvegardes, sans migration silencieuse. Relever la version réellement courante avant de la choisir. Actualiser catalogue et documentation si des valeurs sont retenues ; tests appropriés et UI ciblée si l’affichage ou les interactions changent. Préserver les travaux concurrents et la partie utilisateur.

## Lien avec la campagne future

Une alliance, un sanctuaire ou un objet sacré ne doivent pas être narrativement présentés comme essentiels tout en étant presque toujours désavantageux à obtenir. Leur valeur devra être concrète : refuge, soutien durable, capacité utile aux étapes suivantes. Cette intention informe la conception future ; elle n’autorise pas l’ajout de mécaniques de campagne au rééquilibrage de journey.9.

## Message de transmission

> Reprends plans/consignes-reequilibrage-objectifs-journey9.md. Diagnostique séparément les politiques et le contenu, puis teste une seule famille de paramètres à la fois sur les cas appariés Namar/Audience, l’accès aux protections et le gel de Rémat. Préserve les préparatifs facultatifs, la portée des dangers et l’ordre de résolution. Mesure le gain réellement conservé et les coûts de repioche, pas seulement les récompenses affichées. Élargis les simulations si les résultats le justifient, et rapporte les contre-exemples et limites avant de conclure sur l’équilibrage.

Consigne documentaire rédigée ici : aucun réglage, test ou simulation nouveau exécuté dans cette conversation.
