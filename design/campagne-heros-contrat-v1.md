# Héros — contrat expérimental intégré

Le contrat des talents reste applicable avec [l’extension Tazir](campagne-tazir-contrat-v1.md), désormais sous campaign.3-tazir-dev. Les références ci-dessous à la version des deux chapitres sont historiques ; identité, checkpoint et fonctionnement des héros sont conservés.

30 octobre 2026. Applique le cadrage `campagne-heros-2026-10-30.md` à la tranche existante. Le choix du héros, son statut de membre et le talent passif/actif sont les décisions utilisateur. Les chiffres et limites ci-dessous sont des valeurs de travail explicites, à éprouver. L’utilisateur a confirmé ici le checkpoint **au début de chaque chapitre, même héros, même bannière, même graine, gains/pertes du chapitre annulés**.

## Identité et progression

Un héros choisi parmi cinq, en plus de la bannière. Les cartes de sélection montrent les caractéristiques existantes ; aucun doublon ajouté, paquet de 17 cartes au départ. Bronze/0 XP et aucun objet initial, progression et deux équipements identiques aux compagnons. Identité conservée entre chapitres et au réessai ; changer de héros exige une nouvelle campagne.

| Héros | Instance existante | Guerre/Science/Travail | PV |
| --- | --- | --- | ---: |
| Maïra | m1 | 3/0/0 | 2 |
| Élem | m11 | 1/0/3 | 2 |
| Eshara | m5 | 0/3/0 | 2 |
| Hador | m2 | 2/0/1 | 4 |
| Tirsa | m4 | 2/1/0 | 2 |

La rareté reste indépendante du statut héroïque. Talent ordinaire et effet de promotion restent séparés : le talent ordinaire d’interception de Maïra est remplacé par son interception facultative pour éviter une blessure héroïque automatique. Son ancien talent est conservé en métadonnée ; la sélection affiche le talent héroïque réel en partie. L’Archiviste d’Eshara reste cumulable : il ordonne après réussite, sa révélation héroïque renseigne au moment de son engagement, ce ne sont pas deux révélations identiques.

## Fenêtre et usages

Un actif par région, en phase de jeu et hors décision, sans nouvelle ressource ni coût de commandement. Sauf Maïra/Hador, l’actif peut être utilisé depuis une réserve tant que le héros est vivant. L’état sérialisable porte identité, utilisation, limites passives, cible/durée/répartition et renseignements. À la région suivante, usages et limites sont renouvelés ; le réessai restaure ceux du checkpoint. Les renforcements et protections temporaires restent régionaux.

Fermer un panneau de ciblage n’envoie pas de commande et ne consomme rien. Une commande invalide est rejetée atomiquement. Une fois l’actif confirmé, son usage est dépensé ; l’ordre de pioche engagé par Eshara est une décision obligatoire, consultable puis reprenable exactement, sans annulation du gain ou nouvelle pioche.

## Les cinq talents

**Maïra — Partager le fardeau.** Passif : engagée, une fois par tour après acceptation, peut recevoir un paquet d’une blessure destiné à un compagnon vivant du même groupe encore sur le plateau. La conservation de la cible initiale est proposée en carte. Ni famine, ni cible sortie du groupe, ni interception récursive. La protection déjà acquise par la cible évite de demander une interception inutile. Les PV du nouveau destinataire et l’échec éventuel sont annoncés ; choisir le sacrifice reste possible. L’actif requiert au moins un compagnon dans son groupe : jusqu’à la fin du tour courant, chaque paquet d’une blessure peut être attribué à un participant vivant admissible ; chaque participant choisi ne sert qu’une fois à cette répartition. La cible initiale reste possible quand les autres choix sont épuisés. Les protections du destinataire sont ensuite appliquées. Les paquets supérieurs à une blessure ne sont pas découpés par ce prototype.

**Élem — Consolider.** Actif : choisir un secondaire actif occupé doté d’un danger local, non déjà protégé par ce talent, et poser une charge annulant son prochain danger local. Passif : si Élem est engagé au moment de la pose sur un ouvrage, la protection a deux charges. Pas de soin ni de bonus numérique compensatoire ; aucune portée vers entrée, vague du principal, antagoniste ou famine. Le passage des toits, le charron et le grand bac sont identifiés comme ouvrages dans les seules données de campagne. Cela précise une protection locale utile sans affaiblir les dangers globaux déjà supprimés par les préparatifs. Cette version n’ajoute pas un nouveau préparatif Ouvrage à chaque chapitre.

**Eshara — Prévoir la route.** Passif à la première affectation régionale : révéler deux lieux réels encore en réserve. La réserve actuelle étant vide, révéler à défaut les deux premiers secondaires du chapitre suivant s’il existe ; aucune réserve artificielle ni carte créée. Dernier chapitre sans réserve ni destination : rien à révéler. La connaissance est enregistrée et consultable depuis son talent. Actif : réordonner jusqu’à trois cartes réelles au sommet de la pioche ; au moins deux cartes requises pour un choix utile. Pioche vide ou unique : rejet sans consommation. Pas de mélange de la défausse, pas de pioche gratuite. Les cartes proposées constituent une connaissance légitime pour le joueur et le pilote.

**Hador — Ouvrir la marche.** Passif : le premier compagnon arrivant après lui sur son objectif dans la région évite la blessure d’entrée ; cette arrivée consomme le bénéfice même si ce lieu n’a pas de blessure d’entrée. Hador ne se protège pas lui-même et un compagnon arrivé avant lui n’est pas couvert rétroactivement. Actif : Hador engagé subit d’abord une blessure volontaire, puis s’il survit tous les membres de son groupe gagnent +1 dans les trois domaines pour la région. Les boucliers peuvent couvrir l’effort ; pas d’interception ou protection de bannière de ce coût volontaire. À zéro PV : échec avant renfort, aucun soin ultérieur possible. Le panneau affiche ses PV et le risque avant confirmation.

**Tirsa — Reprendre courage.** Passif : une fois par région, à une réussite de son groupe où elle et au moins un compagnon ont survécu, +1 XP aux autres participants éligibles en plus de l’XP normale. Aucun bonus pour elle, les KO, les membres hors groupe ou l’entraînement. S’applique aux secondaires, antagoniste ou principal, avant promotions. Un point excédant le seuil argent passe au nouveau compteur ; après or, plus d’XP accumulée. Actif : choisir en carte un membre vivant de la défausse non déjà réservé ; il y reste jusqu’au renouvellement de main, puis rejoint la main après la repioche normale à cinq. Aucune affectation immédiate. Si la région se termine avant ce renouvellement, la réservation temporaire expire à la transition.

## Échec, checkpoint et sauvegarde

Toute blessure réellement reçue, y compris entrée, local, vague, antagoniste, famine, effort volontaire et digue, peut provoquer l’échec. Protections/interceptions autorisées résolues d’abord ; dès les PV du héros à zéro : phase perdue, décisions et effets restants effacés, aucune récompense ni soin après. La halte ne ressuscite pas un héros mort. Les épuisés ordinaires conservent leur règle de récupération.

Checkpoint créé après la pioche de début du chapitre. Réessai : même héros/bannière, PV, XP/rareté/objets, vivres, faits, offres, usages et curseur aléatoire qu’au checkpoint ; tentatives conservées séparément. L’ordre de résolution et la conservation dynamique des cartes restent ceux de la campagne.

Règles `campaign.2-heroes-dev`, enveloppe de commandes `canaan-campaign` version 1 conservée. `options.heroId` est enregistré explicitement ; Maïra est le choix initial affiché dans l’UI, modifiable avant départ. Anciennes sauvegardes `campaign.1-dev` refusées et conservées, archivées avant remplacement confirmé ; aucun héros attribué par migration. Voyage rapide journey.11 inchangé. Ironman et nouveaux portraits hors lot.

## Limites

Valeurs de travail, pas cinq profils équilibrés définitivement. Risque d’un héros fragile engagé trop longtemps et intérêt stratégique du maintien en réserve à tester humainement. La révélation d’Eshara dépend du contenu réellement disponible ; Élem renforce ici les protections locales d’ouvrages, sans inventer une immunité générale. La campagne complète, la réserve enrichie et les héros supplémentaires restent hors de ce lot.
