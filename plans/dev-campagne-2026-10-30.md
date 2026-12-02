## Retour : coordination et escalade — 31 octobre 2026

Règles campaign.7-escalation-dev : minimums de domaine combinés à l’influence sur les quatre derniers principaux. Croissance à partir du tour 4 dans les terres, accélération au tour 6 en finale, plafonds respectifs +6/+10. main-condition.js cible l’influence dans un arbre all ; mainGrowthStep partage le calendrier entre effets et présentation. Aides et difficulté modifient seulement l’influence. Voyage inchangé ; anciennes sauvegardes conservées sans migration. Contrat à la racine : design/campagne-escalade-contrat-v1.md. Les sections suivantes sont historiques.

## Campagne complète — 31 octobre 2026

Douze chapitres jusqu’à la libération, règles campaign.6-finale-dev. finale.js fournit deux chapitres et les aides dérivées des faits ; CAMPAIGN_RETURN_PATH ordonne Méren/Rémat/terres/ville. Le domaine annonce les aides (journal et fiche), adapte les commandements et termine après le principal final. Checkpoints/sauvegarde versionnée préservés. Contrat : design/campagne-finale-contrat-v1.md ; preuves : plans/campagne-finale-resultats-2026-10-31.md (à la racine du dépôt). Les sections antérieures ci-dessous sont historiques.

# Plan de développement — première tranche du mode campagne

## Campagne — dix chapitres, 31 octobre 2026

Règles campaign.5-return-dev : trois chapitres initiaux, cinq confrontations dans l’ordre libre, puis Méren et Rémat. Contenu supplémentaire dans content/v2/confrontations.js et return-chapters.js ; transitions, acquis et décisions restent dans le domaine. Halte avant chaque entrée, checkpoint après entrée effective, sauvegardes incompatibles conservées sans migration. Terres de Canaan et finale à venir. Référence : design/campagne-retour-contrat-v1.md (à la racine du dépôt). Les livraisons antérieures ci-dessous sont historiques.


30 octobre 2026. Passation vers la conversation de développement, à la demande du porteur du projet. **Ce document prépare l’implémentation ; aucun code de campagne ni simulation n’est exécuté ici.**

## Mise à jour héros — point d’entrée actuel

**Suite exécutée : Tazir** sous campaign.3-tazir-dev. [Contrat de la troisième étape](../design/campagne-tazir-contrat-v1.md), [tests/UI/pilote ciblé](tazir-resultats-2026-10-30.md). Trois chapitres jouables, deuxième halte et conservation ; aperçu des cinq confrontations seulement. Prochain développement : confrontations, accès et récompenses sacrées à spécifier, puis Méren/Rémat et retour. Les tests et pilotes déjà livrés ne sont pas à relancer sans changement motivant leur reprise.

**Lot exécuté** : [contrat des cinq héros](../design/campagne-heros-contrat-v1.md), [rapport ciblé](heros-resultats-2026-10-30.md). `campaign.2-heroes-dev`, checkpoint par chapitre confirmé par l’utilisateur. Les étapes ci-dessous décrivent les consignes ayant conduit à cette livraison ; ne pas relancer les développements ou matrices déjà réalisés. Prochaine étape : essais humains et questions d’équilibrage ciblées, puis suite de campagne.

La tranche expérimentale a depuis été implémentée sans héros sous `campaign.1-dev`, conformément à un report explicite de l’utilisateur : voir [résultats](campagne-tranche-resultats-2026-10-30.md) et [contrat](../design/campagne-contrat-v1.md). Ne pas refaire les lots déjà livrés. Le prochain lot ajoute les héros selon [la note du 30 octobre](../design/campagne-heros-2026-10-30.md) : choix du joueur, membre de la caravane, pouvoirs en plus de la bannière, **talent exprimé par un passif et un actif**. La suite du plan conserve le cadrage initial ; ses mentions d’absence d’implémentation décrivent sa rédaction d’origine.

### Lot suivant : intégrer les héros à la tranche existante

1. Fixer le contrat des cinq directions proposées (Maïra, Élem, Eshara, Hador, Tirsa), les caractéristiques et le choix initial. Le principe passif/actif est retenu ; effets exacts, chiffres, présence requise et fréquence restent à préciser. « Une utilisation active par région » est une base proposée, pas une décision déjà verrouillée.
2. Associer le héros choisi à une instance unique du paquet et à la bannière conservée ; pas de copie ajoutée silencieusement, pas de perte d’XP ou d’équipement à la transition. Préserver la tranche sans héros comme état ancien, sans désigner un héros à sa restauration.
3. Remplacer le marqueur `heroes.status = deferred` dans les nouvelles campagnes selon le schéma retenu ; sérialiser identité, passif, actif, usages/durée/cibles. Versionner l’évolution incompatible et préserver les anciennes sauvegardes sans migration silencieuse.
4. Implémenter passifs et actifs par commandes/effets déterministes et décisions existantes. Pas de mutation UI, pas de double déclenchement avec talents ordinaires ou promotions ; invalidité et annulation ne consomment pas l’usage par accident. Préserver la portée des dégâts et l’ordre de résolution.
5. Intégrer l’échec immédiat à zéro PV et fixer le checkpoint/rejeu standard avant de l’exposer au joueur. Restaurer aussi les usages actifs, XP, ressources et faits au réessai selon contrat ; aucune duplication de bénéfice par chargement. Ironman reste hors lot sauf nouvelle demande.
6. UI : choix du héros en cartes à côté du choix de bannière, passif et actif lisibles, cible et disponibilité de l’actif, prévisualisation des coûts volontaires. Ne pas présenter un passif comme un bouton ni ajouter d’acquittement de gain automatique. Garder les cartes/détails et le plateau stables.
7. Tests : sélection unique et cumul bannière, passif en présence/absence selon contrat, déclenchements uniques, actif valide/invalide/annulé, épuisement d’usage et reset, sauvegarde pendant décision, réessai/transition et échec héros (dont famine), absence de régression voyage rapide.
8. Après tests, contrôles UI isolés sur les trois formats et pilote de simulation couvrant chaque héros retenu sur les deux chapitres. Comparer quelques couples héros/bannière sur mêmes graines/états, en séparant règles et politique de bot ; distinguer héros actif/héros jamais engagé. Pas de produit cartésien massif automatique : annoncer le périmètre, élargir si les premiers résultats révèlent un doute. Les anciens 36 parcours sans héros sont une référence technique, pas une preuve d’équilibrage du nouveau lot.
9. Livrer contrat actualisé, rapport ciblé et documents de reprise ; conserver les portraits existants tant qu’ils conviennent. Ce lot n’exige ni un nouveau portrait pour chaque héros ni l’extension aux douze étapes.

## 1. Périmètre et ordre des références

Lire AGENTS.md, plans/etat_actuel.md, TODO.md et app/ARCHITECTURE.md. Vérifier l’état Git et le moteur réellement courant ; base constatée : journey.11. Préserver le travail modifié/non suivi et les travaux concurrents. Pas de reset, nettoyage global, refonte du prototype ou commit global.

Références de campagne, à lire dans leur ordre de décision :

- design/campagne-heros-2026-10-30.md : choix du héros, passif/actif et cinq directions proposées, dernier cadrage héros.
- design/campagne-decisions-2026-10-27.md : héros, échec, famine, XP/promotions, deux équipements, bénédictions et halte à choix unique. Sa structure initiale « chaque mission = cinq régions » est remplacée par les décisions narratives suivantes.
- design/campagne-histoire-et-parcours-2026-10-29.md puis design/campagne-trame-detaillee-2026-10-30.md : structure et histoire actuelles.
- design/campagne-design-regions-2026-10-30.md : lieux, scènes et questions géographiques.
- design/campagne-objectifs-secondaires-2026-10-30.md : 48 candidats narratifs, sans catalogue de règles validé.
- design/qualite-editoriale-et-slop.md : ajouts sobres, pas de réécriture générale pendant les développements.

La structure cible est **sept régions fixes et cinq confrontations à ordonner**, pas sept voyages de cinq régions ni douze voyages. L’introduction Namar → Canaan les précède. Les cinq confrontations sont disponibles à partir de Tazir et doivent être accomplies une fois avant l’entrée dans les terres de Canaan. Leur ordre est libre ; aucune ne réclame la récompense d’une autre. L’accès géographique exact reste à définir avant la carte finale.

### Livrable de cette première phase

Un mode campagne sélectionnable et reprenable, indépendant du voyage rapide : **Canaan assiégée → halte à activité unique → Sarel**, avec principaux, secondaires, antagonistes, progression individuelle, conséquences persistantes, victoire de tranche et reprise après échec. Utiliser les noms exacts des régions pour ne pas confondre ce Canaan initial avec le final.

Les systèmes de campagne doivent être extensibles aux douze étapes, mais ne pas annoncer une campagne complète à l’issue de cette tranche. Le passage vers Tazir peut être présenté comme non encore disponible ; ne pas laisser un bouton qui efface ou réinitialise la caravane. La production complète des douze étapes et des illustrations finales relève d’une phase suivante.

## 2. Décisions à préserver

- Le peuple fuit après la chute de Canaan, rassemble des alliés et des aides sacrées puis revient libérer la ville. Conserver espoir, fatigue et avenir des enfants ; pas de nouveau décès inventé par un texte générique.
- Un antagoniste par région, distinct du principal et placé à côté. Il se combat comme un objectif ; sa neutralisation retire sa menace et donne une récompense. Son sort est raconté selon l’issue ; aucune résurrection d’un ennemi tué ni annulation d’une victoire par une fuite narrative.
- Principal = accomplissement de région ; secondaire = bénéfice facultatif à dangers locaux ; antagoniste = opposition pouvant agir globalement. Les confrontations obligatoires de la campagne ne rendent pas tous les antagonistes obligatoires.
- Coûts d’entrée immédiats et dangers limités aux membres engagés sur le plateau selon la direction actuelle ; la famine de campagne garde son traitement spécifique, décrit plus bas. Pas de portée vers la main/pioche/défausse via une interception.
- Affectations irréversibles, pas de repli, aucun plafond générique de participants. Conserver gauche à droite, décisions et effets successifs, vérification du principal avant les dangers restants. Pas de tenue obligatoire ajoutée au principal.
- Les participants d’un objectif réussi rejoignent la défausse ; pas de transfert gratuit vers le principal. Équipements inclus dans leurs domaines **et l’influence générale**, conformément au dernier arbitrage ; renforcements temporaires inchangés.
- Le voyage rapide conserve ses règles, sa difficulté, ses cartes et sa sauvegarde. Ne pas lui appliquer la nouvelle famine, les deux équipements ou les haltes de campagne par défaut.

### Progression déjà décidée

- Héros à zéro PV : échec immédiat, pas récupération comme simple épuisé. Standard : réessai depuis l’état de départ de l’expédition défini au contrat ; gains et pertes de la tentative annulés. Ironman est une possibilité à prévoir, hors première tranche sauf demande spécifique.
- Famine campagne : 1 blessure puis défausse de chaque victime ; à zéro PV, membre ordinaire épuisé, héros en échec. Escalade 1/2/4… membres touchés, sans annonce des victimes, compteur remis à zéro au changement de région uniquement. Ne pas convertir cela en pertes définitives du voyage rapide.
- Réussite d’objectif : 1 XP pour chaque participant éligible selon le contrat à préciser. Bronze → argent après 10 XP ; argent → or après 40 nouveaux XP. Promotion immédiate ; KO remet l’XP à zéro, pas la rareté acquise.
- Argent : choisir statistiques ou effet prédéfini propre au personnage. Or : obtenir/améliorer cet effet selon l’acquis argent, ou +1 dans les trois domaines, ou +2 dans le domaine principal. Ne pas accorder la version améliorée de l’effet à qui ne l’a pas acquis en argent.
- Deux équipements par membre ; troisième gain = remplacer un des deux ou refuser, via cartes. Aucun changement global du voyage rapide.
- Halte : une activité parmi fourrager (+3 vivres dans la capacité), soigner (4 soins, maximum 2 par membre), entraîner (+1 XP aux non-épuisés à l’arrivée). Remplace les gains automatiques, ne s’y ajoute pas. Épuisés ordinaires récupérés à 1 PV mais inéligibles à l’entraînement de cette halte ; cohortes à figer avant récupération.
- Bénédictions obtenues sur des objectifs, pas gratuitement à la fin d’une mission ; un type/domaine accessible par mission et persistance/cumul de campagne selon les décisions antérieures. **L’unité “mission” doit être redéfinie avant application à la structure actuelle** : pas une nouvelle bénédiction gratuite à chacune des douze étapes.

## 3. Lot 0 — contrat de règles avant développement des comportements ambigus

Livrable : design/campagne-contrat-v1.md, à créer par les développeurs avec décisions, valeurs de travail et questions explicitement ouvertes. Ne pas transformer les propositions artistiques en mécaniques implicites. Pas de nouvelle demande d’autorisation générale ; arbitrage ciblé si une décision utilisateur est réellement manquante.

À fixer :

1. Héros : le choix par le joueur, son statut de membre et son talent passif/actif en plus de la bannière sont désormais décidés. Fixer le catalogue, les caractéristiques, l’instance de départ, les effets exacts et leur fréquence selon design/campagne-heros-2026-10-30.md ; ne plus présenter le principe de sélection comme une question ouverte.
2. Checkpoint standard : début du chapitre ou d’un ensemble de chapitres, état exact des cartes/PV/vivres, graine de reprise et choix modifiables. Les anciennes décisions parlent d’expédition de cinq régions : ne pas appliquer silencieusement ce découpage abandonné.
3. Difficultés : identifiants et gains de campagne, capacité de vivres et initialisation. Les termes anciens Facile/Normal/Difficile ne remplacent pas automatiquement les trois réglages techniques actuels.
4. Antagoniste : condition, effets d’entrée/globaux/locaux, récompense, ordre de résolution et position par rapport au principal/secondaires. Proposition à discuter : fenêtre de résolution explicite avant la vérification principale pour que le neutraliser annule ses prochains effets, sans changer l’ordre existant des secondaires. Toute charge globale est comptée avec celle du principal, pas ajoutée aveuglément.
5. Sort d’un antagoniste non neutralisé au départ : cesse-t-il d’agir avec la région, laisse-t-il une conséquence annoncée ? Son histoire future ne doit pas prolonger une sanction retirée.
6. XP : participants KO/retirés, attribution sur antagoniste et principal, ordre coûts de réussite → XP → promotions → autres récompenses. Choix de promotion suspendant le moteur, dénouement immédiat après zéro PV héros, sans continuer à attribuer des gains après échec.
7. Catalogue de promotions argent/or : valeurs statistiques argent, domaine principal des profils mixtes, XP après or, effets personnels réellement définis. Pour la tranche, proposer un roster limité explicitement expérimental si le catalogue complet n’est pas prêt ; ne pas remplacer silencieusement les choix par un simple bonus générique pour tous.
8. Équipements : doublons, remplacement individuel et interaction talents/modificateurs ; aucune perte du premier objet en équipant le second.
9. Bénédictions : unité de limitation, nombre d’obtentions, domaine, éligibilité de base ou modifiée, recrues futures. Le bassin et le sceau narratifs ne deviennent pas automatiquement des bénédictions +1 de domaine.
10. Conséquences narratives : alternatives de secours/ressources réellement possibles et lisibles, gains non exclusifs cachés, sorts d’Aram/Sévra, faits persistants ou annulés au réessai.

La première tranche n’exige pas de résoudre toute la cosmologie, le portrait des douze antagonistes ou la carte définitive ; éviter d’en faire des blocages techniques. En revanche, ne pas coder par défaut une règle ambiguë touchant le héros, l’échec ou la sauvegarde.

## 4. Lot 1 — état, session et persistance de campagne

Examiner application/v2/JourneySession.js, RegionSession.js, createRegionEngine.js, domain/v2/engine.js, region/journey.js, infrastructure/RegionSaveStore.js et leur couverture actuelle. Ajouter des modules de campagne dédiés si cela évite de surcharger les règles du voyage.

Définir : version des règles et schéma campagne, seed/difficulté/options, instance persistante des membres, héros, rareté/XP/promotions, deux équipements, bénédictions, chapitre actif, sept étapes fixes, cinq confrontations accomplies, faits narratifs, checkpoint et tentative. Séparer identifiants de chapitres/lieux et noms affichés.

Créer une session de campagne à commandes déterministes. Conserver IDs, cardCount/burned et provenance des cartes au passage des chapitres ; ne pas reconstruire une caravane neuve à chaque transition. Les nouveaux compteurs et cohortes appartiennent à l’état sérialisable, pas seulement à l’UI.

Sauvegarde de campagne dans un emplacement distinct du voyage rapide, protocole versionné propre (ex. campaign.1 si disponible). Restauration atomique et validation des données. Conserver les anciennes données incompatibles, pas de migration silencieuse. Ne pas imposer une version nouvelle de voyage si son comportement n’a pas changé.

Le réessai restaure la caravane ET la graine/curseur aléatoire selon contrat, les ressources, les offres, faits narratifs, gains, XP et chapitre : aucune duplication ni exploitation par rechargement. Historique des tentatives séparé du progrès acquis. Journaliser les commandes de métacampagne (départ, halte, reprise, promotion) afin de rejouer toute la progression, pas seulement une région.

Critère de sortie : transition synthétique, sauvegarde/restauration et réessai déterministes sans modifier le profil utilisateur ni le voyage rapide.

## 5. Lot 2 — systèmes de campagne, sans contenu massif

Implémenter dans cet ordre, avec tests ciblés :

1. Héros, dégâts, épuisement et échec immédiat ; protections résolues avant de constater les PV réellement nuls, aucun soin ultérieur pour annuler l’échec.
2. Famine distincte du voyage rapide : cohortes de victimes, défausse, KO/XP et héros ; tirage reproductible et absence d’annonce anticipée.
3. XP et promotions comme décisions de récompense : pas de double XP au rechargement ; promotions successives correctement sérialisées.
4. Deux équipements et remplacements/refus en cartes ; calculs, previews et porteurs admissibles synchronisés. Les deux objets contribuent selon leurs valeurs à l’influence comme aux domaines.
5. Halte à une activité et récupération des épuisés : valider une seule activité, fixer les participants à l’arrivée, distribuer les soins sans excès, gérer les promotions d’entraînement.
6. Antagoniste comme catégorie distincte : un par région de la tranche, place propre hors des quatre secondaires ; ciblage des commandes autorisées, neutralisation unique, retrait immédiat de ses prochains effets et récompense unique.
7. Bénédictions : primitives et test de persistance/éligibilité selon contrat. Pas de gain artificiel dans la tranche pour “montrer le système” si aucun objectif porteur n’a été décidé ; une fixture peut couvrir le système.

Partager les primitives utiles sans lier l’ensemble du moteur au mode campagne. Aucun DOM/audio dans le domaine ; aucun changement de PV ou de faits narratifs depuis l’UI.

## 6. Lot 3 — Canaan assiégée, halte, Sarel

Utiliser des données de campagne distinctes, pas une modification du voyage rapide pour faire fonctionner le prototype.

Canaan : principal d’évacuation, Aram antagoniste, quatre candidats secondaires (passage des toits, four encore chaud, atelier du charron, magasins du canal exceptionnel). Sarel : principal de sortie, Sévra antagoniste, candidats (pieux de repérage, maison sur pilotis, filets relevés, grand bac exceptionnel). Consulter la note artistique pour les scènes et gains ; fixer dans le contrat les chiffres et dangers, la réserve finie et les remplacements. Les quatre propositions par chapitre ne constituent pas une réserve complète par défaut.

Une protection doit atténuer un effet précis sans être implicitement obligatoire ; aucun secondaire ne vole l’accomplissement du principal. Les menaces des deux catégories majeures doivent rester compréhensibles : commencer sobre, afficher le cumul réel. Le plateau n’a pas de cinquième secondaire.

Écrire des choix narratifs qui produisent de vrais faits persistants, sans donner toujours une option secrètement supérieure. Pas de mort scénarisée d’un membre absent de la partie. Récompenses, blessure et état d’Aram/Sévra sont cohérents avec les événements. Les textes collectifs actuels du voyage ne sont pas écrasés.

La transition Canaan → Sarel traverse géographiquement Rémat : utiliser une transition de fuite clairement provisoire tant que la carte n’est pas validée, sans déplacer les lieux ni ajouter une huitième région de campagne. Ce point ne doit pas bloquer la vérification de la session.

Fin de Sarel : bilan explicite de la tranche, sauvegarde persistante exportable/reprenable, Tazir signalée non encore jouable. Pas de fausse victoire de libération finale.

## 7. Lot 4 — interface et lecture de l’histoire

Examiner V2App.js, CaravanSelection.js, JourneyScreens.js, RegionBoard.js, objectiveTypes.js, ObjectivePreview.js, DetailSheets.js, pressure.js, RegionEffects.js et l’infrastructure de choix/save. Ne pas tout réécrire ; garder les composants partagés quand le contrat suffit.

- Choix explicite Voyage/Campagne et reprises distinctes. Confirmer une opération destructive seulement si elle remplace réellement la campagne existante, pas pour chaque gain.
- Héros, PV, XP/rareté, deux équipements lisibles en cartes/détails sans allonger continuellement le plateau. Éligibilité aux gains annoncée.
- Principal et antagoniste voisins mais visuellement distincts ; objectifs et dangers consultables, effets globaux avec source explicite. Ne pas réutiliser “secondaire” pour l’antagoniste dans l’aide ou les invariants de quatre places.
- Blessures d’entrée, neutralisation, récompenses, promotion et halte séquencées, panneaux hors flux ; consulter le plateau et refuser les offres facultatives. Gain automatique sans acquittement.
- Une activité de halte exclut les deux autres ; les soins partiels et refus suivent le contrat sans rouvrir le choix d’activité.
- Reprise pendant une décision exactement au bon endroit, sans perte des options ni réexécution des gains.
- Contenu narratif et recherches visuelles comme supports provisoires, aucun remplacement d’asset validé. Les images ne figent pas un héros ou une échelle angélique sans décision.

Contrôles isolés 1140/825/390 px, clic/glisser, souris/tactile si disponible, clavier et mouvement réduit. Ne pas utiliser la partie utilisateur, ni supposer un serveur actif. Interdire le passage au voyage rapide d’options/états de campagne.

## 8. Lot 5 — vérifications et simulations de la tranche intégrée

Les tests ciblés accompagnent chaque lot ; une fois la tranche intégrée, lancer une suite complète justifiée par les changements transversaux, puis corriger. Les tests doivent démontrer des comportements et invariants, pas simplement recopier les tableaux de contenu.

Cas prioritaires :

- Mort du héros dans chaque source de dégât et famine, plus protections/interceptions ; arrêt des effets, rollback de tentative, absence de résurrection à la halte.
- Famine 1/2/4 de campagne, défausse vs KO, reset région et absence de victimes annoncées ; voyage rapide inchangé.
- XP de réussite et d’entraînement, bronze 10 puis argent 40 nouveaux XP, KO, choix argent/or, reprise pendant promotion.
- Deux équipements, refus/remplacement d’un seul, calcul de domaines/influence et sérialisation.
- Cohorte avant récupération à la halte, une activité unique, entraînement excluant les épuisés à l’arrivée.
- Antagoniste vs principal, neutralisation avant ses prochains effets, départ sans le vaincre, gains uniques et sorts narratifs cohérents.
- Conservation/défausse/repioche/cardCount, faits et checkpoint entre chapitres, rejeu multi-chapitres et multi-tentatives.
- Ancienne sauvegarde et voyage rapide conservés ; blocage indéterminé ne devenant pas une fausse défaite.

### Simulations après intégration

Créer un pilote campagne ou adapter les outils existants sans modifier les règles pour les bots. Les profils de voyage ne connaissent pas nécessairement héros/antagonistes/promotions/haltes : traiter une politique manquante comme erreur de pilote, pas comme échec stratégique.

Premier passage : graine fixe, trois politiques (fuite rapide, protection du héros/prudente, investissement) et trois décisions de halte, soit neuf cas contrôlés sur Canaan → halte → Sarel pour un roster/difficulté fixes, avec couverture ciblée supplémentaire des erreurs/échecs et reprises. Les politiques utilisent la même information visible et les commandes publiques.

Après stabilité : trois graines × trois politiques × trois difficultés effectives du contrat = 27 voyages de tranche avec choix de halte autonome et même sélection de héros/roster. Si plusieurs rosters sont retenus, faire une extension ciblée motivée au lieu de multiplier une matrice complète par défaut. Paramétrer et consigner le périmètre réellement exécuté ; annoncer le coût de travail en termes de cas et d’objectif, sans crédits inventés.

Mesures : survie du héros, issue et causes, tours, PV et membres épuisés, famine et nombre de victimes/défausses distinctes, XP perdue/gagnée, promotions, équipements, préparatifs, activité de halte, antagonistes tentés/neutralisés, ressources avant/après Sarel, récompenses réellement utilisables et état de départ d’un éventuel chapitre suivant. Limites d’actions, bugs et blocages prouvés/indéterminés séparés des défaites.

Rejouer un cas de chaque politique et les cas de reprise à état identique. Une variante de paramètres se compare depuis le même état avant décision ; corriger d’abord les politiques à règles constantes. Ne pas chercher des taux égaux ni conclure sur le plaisir humain à partir de neuf/27 cas. Après diagnostic, modifier une famille à la fois, vérifier les contre-exemples et éviter de relancer toute la matrice sans raison.

Livrer un rapport avec options/version de règles/profils, graines, commandes, résultats et limites. Les simulations ne remplacent pas l’essai humain de la lecture du héros, du coût de l’antagoniste et de la halte.

## 9. Critère de fin de première phase et extension

Première phase terminée seulement quand : Canaan + halte + Sarel sont jouables de bout en bout, sauvegarde/reprise/échec corrects, antagoniste et progression visibles, tests et UI isolée vérifiés, simulations après intégration exécutées et rapportées, limites de contenu et arbitrages consignés. Pas de campagne dite complète.

Puis proposer une phase suivante : Tazir et menu des cinq confrontations, registre des accomplissements et effets des alliances/objets, puis Méren/Rémat et retour. Vérifier tous les ordres des cinq confrontations sur le graphe (120 permutations logiques, pas 120 campagnes simulées d’emblée) et la contrainte avant région 6 ; aucune softlock selon la récompense d’une autre. Les sept régions fixes ne se réordonnent pas.

Le Dépositaire n’est pas un ennemi maléfique : son statut de confrontation doit être traduit sans inventer une attaque magique punitive. Les branches d’Aram/Sévra ne sont pas résolues en forçant toujours leur fuite. Carte et assets finaux suivront les décisions artistiques, sans les multiplier avant validation du fonctionnement.

Mise à jour de fin de lot : contrat, architecture, état/TODO, preuves utiles dans plans/region_v2_livraison.md. Si une archive Windows est produite, version client et out/ séparés, paquet vérifié contre les sources, smoke test réel avec profil isolé ; préserver anciennes archives. Aucune publication ni message à une autre conversation sans autorisation explicite.

## Message à copier dans la conversation de développement

> Implémente la première tranche du mode campagne en suivant plans/dev-campagne-2026-10-30.md. Pars du moteur réellement courant et garde le voyage rapide séparé. Fixe d’abord les contrats encore ouverts, puis construis Canaan assiégée → halte à activité unique → Sarel avec héros, progression persistante, deux équipements, antagonistes et sauvegarde/rejeu de campagne. Préserve les décisions narratives et mécaniques ; n’invente pas les arbitrages manquants. Va jusqu’aux tests, à l’UI isolée et aux simulations post-intégration prévues, puis documente les résultats et limites. Ne présente pas cette tranche comme la campagne complète de sept régions fixes et cinq confrontations.
