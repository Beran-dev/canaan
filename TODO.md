# Canaan — prochaines étapes

Référence d’état : plans/etat_actuel.md. Les listes anciennes de plans/refonte_v2.md ne reflètent pas toujours les livraisons récentes.

## Priorité : valider le solo actuel

- [ ] Faire jouer une expédition de cinq étapes sans accompagnement : durée, compréhension des préparatifs, engagements et raisons d’abandon.
- [ ] Équilibrer après mesure : aides de camp, coût du temps, récompenses/recrutement et soutiens. Conserver les trois réglages validés tant qu’aucun changement n’est retenu explicitement.
- [ ] Distinguer blocages stratégiques, éventuelles erreurs du détecteur, épuisement et famine. Ne pas promettre une preuve exhaustive de blocage.
- [x] Préparer une version testeurs : Windows 0.3.4/journey.8 avec catalogue illustré, aide, guide autonome, questionnaire volontaire et parcours comparables ; reprise/export vérifiés dans le lot 0.2.0, 121 images hors ligne vérifiées dans 0.3.0 sur profil isolé. Distribution : app/out/resource-parchment-0.3.4/make/zip/win32/x64/Canaan-win32-x64-0.3.4.zip.
- [ ] Vérifier cette distribution sur une autre machine Windows ; recueillir ensuite les premiers retours humains.
- [ ] Finaliser le nettoyage des artefacts UI temporaires identifiés dans plans/etat_actuel.md, sans effacer les rapports ni toucher à la partie utilisateur.

## Ensuite, selon le périmètre choisi

- [x] Documenter la direction narrative et les principes des textes d’ambiance : [référence éditoriale](design/narration-principes.md).
- [x] Recenser et rédiger un premier corpus de textes d’ambiance : [109 propositions](design/narration-corpus.md), couverture et titres comparés au catalogue actif journey.8, sans doublon.
- [x] Intégrer les textes d’ambiance des cartes et équipements dans les panneaux de survol, avec contrôle bureau/mobile.
- [ ] Intégrer les textes des objectifs et les autres fiches de détail ; poursuivre la relecture éditoriale et visuelle du corpus.

- [x] Premier lot diversité/adversité : approches, outils tactiques, nouveaux talents, échéances régionales, menaces ponctuelles et raccourcis dangereux (journey.8).
- [ ] Tester ces choix avec des humains et enrichir ensuite les synergies ; équipements à malus et recrues blessées restent proposés, non implémentés.
- [ ] Générer des trajets déterministes et des accès conditionnels, avec contraintes de faisabilité ; le graphe actuel reste fixe.
- [ ] Déblocages d’options entre les expéditions, sans bonus numériques de campagne dans le mode rapide.
- [ ] Campagne persistante : suivre [les décisions du 27 octobre](design/campagne-decisions-2026-10-27.md), avec héros, bénédictions, deux équipements, XP/rareté et haltes à choix unique ; garder le voyage rapide séparé.
- [ ] Prototype de concurrence entre caravanes, puis réseau seulement après validation de ses règles.

## Livré, ne pas refaire à la reprise

- [x] Parchemin des ressources tourné : rouleaux haut/bas, textes et boutons droits, quatre formats et clics vérifiés ; Windows 0.3.4 inclut aussi « Forgez votre chemin. ».

- [x] Grand lettrage repris : capitales Cinzel massives, bronze patiné et incrustations de sel ; accueil/plateau contrôlés en quatre formats et contraste forcé, Windows 0.3.3 hors ligne.

- [x] Typographie thématique : Cinzel Decorative, Alegreya et Alegreya Sans embarquées, chiffres alignés, accents et menus/plateau/dialogues vérifiés en quatre formats ; Windows 0.3.2 hors ligne.

- [x] Porteur des blessés roux : voile retiré, portrait tête nue intégré au web ; 120 autres images préservées. Retouche incluse dans le ZIP 0.3.2.

- [x] Reprise de 38 illustrations trop proches : silhouettes/compositions/lumières différenciées, 83 images conservées, comparaison et UI vérifiées ; web et ZIP 0.3.1 actualisés.

- [x] Catalogue illustré distinct : 30 personnages, 12 pouvoirs, 64 objectifs et 15 objets/ressources ; intégration main/offres/groupes/camp, images des récompenses et équipements, contrôles bureau/mobile. Prompts et provenance : design/art-direction/illustrations-2026-10-26.md.
- [x] Application séparée du prototype, moteur extensible et rejeu.
- [x] Voyage cinq étapes/sept régions, trois caravanes et quatre parcours fixes.
- [x] Difficultés sélectionnables, graines aléatoires/rejouables, bilan et export local.
- [x] Enveloppe Electron Windows x64 et archive ZIP, reprise et export vérifiés sur profil de test séparé.
- [x] Son automatique au lancement Electron, avec respect de la sourdine et des volumes enregistrés ; version navigateur inchangée.
- [x] Objectifs en parchemins, cartes de main/offres en jetons de bronze, récompenses en icônes et infobulles. Défilement du plateau autorisé uniquement en fenêtre très étroite, sans pagination des objectifs.
- [x] Main renouvelée, recrutement régional, équipements, talents et soutiens ciblés.
- [x] Retrait des plafonds de participants ; effets visuels successifs et interface adaptée aux fenêtres étroites.
- [x] Retours graphiques main/parchemins : noms conditionnés au chevauchement, effets en infobulle avec sceau, domaines à gauche et marges du principal corrigées (web ; ZIP non reconstruit).
- [x] Indicateur d'effet spécial intégré aux gravures du bronze : surbrillance discrète à la place du sceau ajouté.
- [x] Détails v2 en parchemin déroulé et lueur limitée aux détails gravés du pourtour des jetons à effet.
- [x] Menus harmonisés : panneaux parchemin et boutons bronze pour accueil, préparatifs, paramètres, trajet/camp et bilan ; vérification web bureau/mobile, ZIP inchangé.
- [x] Plateau optimisé : compteurs opaques devant la lueur, marges du principal augmentées, registre ressources parchemin/bronze et bande de main réduite.
- [x] Accueil : trois boutons de même taille et marges verticales du parchemin augmentées ; vérifié en 1120 et 390 px.
- [x] Accueil : musique en icône à côté des paramètres, retirée des grands boutons du parchemin.
- [x] Seuils secondaires aux couleurs/symboles des cartes ; Fin du tour en bas du registre des ressources.
- [x] Déplacement de main par pointeur : jeton incliné avec ombre, source masquée, retour si annulé, cibles validées ; souris/tactile émulé, pouvoirs et 8 tests ciblés vérifiés.
- [x] Marges corrigées à la source : bordures fixes pour préparatifs/camp/trajet et padding identique du principal prêt/non prêt. Flèches de main conditionnelles et journal en icône discrète ; contrôles des marges intérieures en 1103/390 px.
- [x] Sauvegardes incompatibles conservées par archivage avant remplacement ; suite complète 166 tests, 12 simulations ciblées et UI en trois formats. Voir plans/diversite_adversite_2026-10-25.md.

- [x] Éclairer en bleu les gravures des cartes à effet spécial, en conservant la matière bronze (27 octobre, intégré au web ; archive Windows 0.3.4 antérieure).

- [x] Intégrer le principal en stèle gravée, les pouvoirs hexagonaux et le fondu latéral des paysages secondaires (web, 27 octobre).

- [x] Renommer les niveaux Facile / Normal / Difficile sans changer leurs réglages ni les sauvegardes.

- [x] Mettre en évidence les approches alternatives et les dangers par icônes et infobulles ; protéger les titres des bords du parchemin.

- [x] Lettrage ancien des noms, cadres/symboles des piles, commandement hexagonal et icônes de récompenses avec illustrations au survol.

- [x] Séparer les bonus verts à gauche et les malus/dangers rouges à droite des objectifs.

- [x] Expliquer Pioche / Défausse / Épuisés / Perdus dans des infobulles.
- [ ] Implémenter les bénédictions d’expédition après cadrage de leur attribution et de leur cumul (design/benedictions-expedition.md).

- [x] Finir le centrage/les pièces bonus-danger, l’icône des vivres et le cadrage sans défilement de la sélection bureau.

- [x] Adoucir les bords des illustrations de détails et épaissir les rouleaux des grands dialogues.

- [x] Aperçu agrandi au survol des membres affectés, effets à côté, petit jeton conservé.

- [x] PV des membres affectés blessés en rouge et choix de route en blocs de pierre sous une carte sur parchemin.

- [x] Séparer le cadre de stèle et son illustration pour afficher un principal distinct dans chacune des sept régions.
