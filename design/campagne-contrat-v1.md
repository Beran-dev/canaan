# Campagne — contrat de la tranche expérimentale

Extension jouable actuelle : [Tazir, troisième chapitre](campagne-tazir-contrat-v1.md), règles campaign.3-tazir-dev. Les mentions de fin à Sarel ci-dessous décrivent la tranche initiale, pas la destination terminale courante.

**Actualisation héros** : les mentions de report et de checkpoint à confirmer de ce contrat initial sont remplacées par [le contrat héros intégré](campagne-heros-contrat-v1.md). Cinq héros disponibles sous campaign.2-heroes-dev ; checkpoint par chapitre confirmé. Les règles hors héros de la tranche restent la référence, sauf le report explicite du surplus XP argent lors d’un bonus de Tirsa.

30 octobre 2026. Application du plan `plans/dev-campagne-2026-10-30.md`. Dernier arbitrage utilisateur : « on a oublié de designer les héros. prévoit cette évolution pour le futur et implémente le reste ».

## Portée

Canaan assiégée → une halte → les digues de Sarel. Voyage rapide journey.11 indépendant. Cette tranche ne constitue ni les douze étapes ni la libération finale. Aucun nouvel asset, aucune distribution Windows.

Héros reportés : `campaign.heroes = { status: "deferred", cardIds: [] }`. Aucun membre désigné arbitrairement, aucun échec héroïque prétendument testé. Le catalogue, la sélection, les protections et l’échec immédiat du héros formeront un futur lot versionné. Ironman reste hors tranche.

## Règles conservées et valeurs de travail

Les valeurs ci-dessous encore ouvertes dans le plan sont **des paramètres expérimentaux**, pas de nouveaux arbitrages canoniques. Le périmètre jouable est limité au roster initial des douze membres et cinq pouvoirs existants, sans recrutement. Les trois bannières restent disponibles. Les talents gardienne/archiviste/artisan sont conservés ; les spécialisations numériques supplémentaires du voyage ne sont pas importées automatiquement.

- Difficultés : identifiants actuels `normal`, `hard`, `extreme`, libellés Facile/Normal/Difficile. Départ à 9/7/5 vivres, capacité 12 ; seuil principal +0/+2/+4. Halte identique dans les trois difficultés. Aucun changement des réglages du voyage.
- Défaite actuelle : aucun membre vivant disponible, détecteur général de blocage non utilisé par la campagne. Le réessai expérimental restaure le début du chapitre, même curseur aléatoire, cartes/PV/vivres/XP/équipements/faits/offres. Gains et pertes du chapitre annulés, historique des tentatives conservé. Le choix définitif du checkpoint devra être confirmé avec les héros ; le mode n’est pas présenté comme le contrat final d’échec héroïque.
- Famine : cohorte des membres vivants non épuisés dans toutes les zones actives, brassée par le PRNG sérialisé ; 1/2/4… victimes distinctes par épisode, une blessure chacune puis défausse si survivante. Les victimes ne sont pas annoncées. Zéro PV : épuisement et XP à zéro, rareté et équipements gardés. Les protections élémentaires existantes s’appliquent ; pas d’interception depuis un autre objectif. Reset du compteur au chapitre suivant seulement.
- Réussites secondaires, antagoniste puis principal : 1 XP par participant encore vivant ; aucun XP aux KO retirés. Seuil bronze 10 puis argent 40 nouveaux XP ; or ne cumule plus d’XP. Les promotions suspendent la résolution avant récompenses matérielles. La carte en promotion et les choix sont sérialisés par rejeu. Choix obligatoires ; offres d’équipement et soins facultatives.
- Argent : +1 domaine principal ou effet personnel de travail. Or : effet personnel (niveau 2 seulement si niveau 1 acquis en argent), +1 dans les trois domaines ou +2 domaine principal. Le domaine principal est celui de base maximal, égalité départagée Guerre/Science/Travail ; le Scribe privilégie donc Science. KO n’efface pas une promotion.
- Catalogue personnel expérimental : douze noms dans `content/v2/campaign.js`, trois familles limitées : protection personnelle, soin personnel, vivres après une réussite à laquelle le porteur a survécu. Niveau argent 1, niveau amélioré 2. Ces effets s’appliquent après XP/promotion, avant récompenses matérielles. Ce catalogue de test doit être enrichi lors du design des personnages ; ce ne sont pas les futurs pouvoirs des héros.
- Deux objets : doublons autorisés, chaque valeur contribue par un modificateur permanent aux domaines et à l’influence. Le troisième propose les deux remplacements séparément ou refus ; le premier objet n’est pas écrasé implicitement. `equipment` reste un alias visuel du premier, `equipments` contient les deux.
- Halte : cohorte d’entraînement figée avant récupération. Épuisés ordinaires revenus à 1 PV ; pouvoirs récupérés. Une activité : +3 vivres dans la capacité, quatre soins maximum deux par membre, ou +1 XP aux non-épuisés à l’arrivée. Refuser les soins restants ne rouvre pas le choix d’activité. Blessures/équipements/promotions persistent, bonus temporaires expirent. Main initiale suivante repiochée à cinq.

## Contenu et résolution

Quatre secondaires fixes par chapitre dont un exceptionnel, réserve **explicitement vide pour ce prototype**. Une réussite laisse un emplacement vide, sans boucle de gains. Cette limitation ne décide pas la future variété du catalogue.

Canaan : principal influence 20, blessure d’entrée par membre supprimée par les toits ; Aram Guerre 9, +2 vivres et fin de son assaut. Toits Travail 5/protection ; four Travail 4/+4 vivres ; charron Science 5/équipement Travail +1 ; magasins Travail 9 et Science 5/+6 vivres et Guerre +2. Les trois lieux risqués blessent leur membre le plus robuste si incomplets, jamais d’autres groupes.

Sarel : principal influence 23, une blessure au plus robuste du principal tous les deux tours sauf repères ; Sévra Guerre 7 et Science 4, +3 vivres et fin du réseau de poursuite. Pieux Science 5/protection (seuil local +1 après deux tours occupés, maximum +2) ; maison Science 4/quatre soins aux seuls participants survivants, maximum deux chacun ; filets Travail 4/+4 vivres avec danger local ; bac Travail 10 et Science 5/+5 vivres et Science +2 avec danger local.

Un antagoniste est à côté du principal, hors des quatre secondaires. Ordre retenu pour cette expérience : antagoniste, secondaires de gauche à droite, vérification du principal, dangers locaux/principal, menace de l’antagoniste, consommation et nouvelle main. La menace d’un antagoniste actif : une blessure au plus robuste du principal ; s’il n’y a aucun membre engagé sur le principal, aucune victime de remplacement. À Sarel, cumul maximal deux blessures sur le principal les tours de vague, clairement attribuées dans les événements. Neutraliser retire la menace avant ses prochains effets, une seule récompense. La sortie victorieuse annule les dangers encore en attente.

Aram/Sévra neutralisés signifie commandement local mis hors d’action, sans mort ni fuite écrite arbitrairement. Un antagoniste laissé actif cesse d’agir au départ de sa région. Le fait « actif au départ » est conservé, sans sanction globale cachée ni décision sur son apparition future. Les toits, pain, outils, magasins et bac gagnés sont des accomplissements indépendants réellement obtenus par les objectifs, pas une alternative secrètement exclusive. Avant de quitter Sarel : rompre la digue (une blessure au plus robuste du groupe principal) ou préserver le passage en ravitaillant les passeurs du détour (deux vivres, option disponible si payables). Coûts annoncés, fait persistant propre à chaque choix ; la blessure éventuelle peut épuiser un participant et annuler son XP après la réussite. Les variantes finales d’Aram/Sévra restent à écrire.

La fuite de Canaan par Rémat vers Sarel est décrite comme provisoire, sans déplacement des lieux. Fin de Sarel : fin de tranche sauvegardée/exportable, Tazir explicitement indisponible.

## Bénédictions et extension

Primitive testable, **aucun objectif porteur ni gain gratuit** dans la tranche. Elle exige une unité d’attribution explicite ; une obtention par unité, cumul entre unités. Éligibilité de travail : domaine de base strictement positif, indépendant des équipements. Aucun découpage des douze étapes en unités de bénédiction décidé ici ; aucun effet mécanique attribué au bassin/sceau. Recrutement futur et unité canonique à définir avant ajout d’une récompense réelle.

État extensible : chapitre/path/accomplissements, faits, bénédictions, rareté/XP/objets, statut futur des héros, checkpoint et tentatives. Les cinq confrontations et les sept étapes fixes complètes seront ajoutées dans les lots suivants ; pas de bouton effaçant la caravane pour dépasser Sarel.

## Persistance

Règles `campaign.1-dev`, enveloppe `canaan-campaign` version 1, emplacement `canaan.v2.campaign-save`. Graine, difficulté et bannière obligatoires/reconstituées avec le journal. Restauration dans une session candidate par commandes publiques, sans état externe injecté ; remplacement atomique seulement après réussite. Anciennes données incompatibles archivées avant remplacement, aucune migration silencieuse. Voyage rapide et sauvegarde utilisateur inchangés.
