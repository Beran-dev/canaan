# Tazir — extension de campagne

Règles `campaign.3-tazir-dev`. [Contrat et paramètres de travail](../design/campagne-tazir-contrat-v1.md). La campagne jouable comporte désormais trois chapitres : Canaan assiégée, Sarel, Tazir. Les cinq confrontations restent un aperçu, sans départ ni récompense ; aucun achèvement fictif de la campagne complète.

## Livré

Deuxième halte, transition conservant la caravane et les acquis, refuge de Tazir, Prévôt facultatif, quatre secondaires, croissance du principal atténuée par le canal, choix de sortie vivres/soins avec faits persistants. L’unique gain possible reste automatique. Fin de tranche à Tazir sauvegardée/exportable, aperçu des cinq confrontations et de leurs enjeux. Écrans de halte, totaux et parcours alimentés par le catalogue. Eshara peut légitimement révéler les premiers lieux de Tazir depuis Sarel.

Version nouvelle, sans prolonger silencieusement les anciennes fins de tranche. Vieilles sauvegardes préservées et refusées atomiquement ; le remplacement explicite archive l’ancien texte selon le mécanisme existant. Outils/proofs des versions précédentes conservés, script héros historique protégé contre l’écrasement de ses sorties sous les nouvelles règles. Images validées et portraits héroïques inchangés.

## Vérifications

**246/246 tests de la suite complète**, puis **48/48 ciblés** après la finition supprimant l’acquittement d’un gain sans alternative. Cas : continuité Sarel/halte/Tazir et compteur de cartes, famine/usages au changement, croissance et protection sans remise à zéro des hausses, neutralisation du Prévôt, soins réservés aux participants et plafonnés, fait choisi, absence de bénédiction gratuite, checkpoint propre à Tazir, rejet des anciennes sauvegardes, sortie unique sans acquittement ni répétition du gain. Les tests de héros, campagne antérieure, sauvegarde voyage et architecture restent passants.

Pilote `tazir.1` : **dix parcours complets**, graine 42, difficulté technique `normal`, Bâtisseurs. Cinq héros gardés en réserve ; Hador/Tirsa avec actifs et politique prudente ; trois variantes de halte pour Hador actif. Ce lot vérifie le troisième chapitre, il ne remplace pas le travail antérieur sur engagement des héros et ne mesure pas l’équilibre de toutes les bannières/difficultés.

| Cas | Tours des trois chapitres | PV héros | Vivres finaux | KO ordinaires | Actifs |
| --- | ---: | ---: | ---: | ---: | ---: |
| Maïra, réserve | 16 | 2 | 11 | 1 | 0 |
| Élem, réserve | 17 | 2 | 6 | 2 | 0 |
| Eshara, réserve | 16 | 2 | 6 | 2 | 0 |
| Hador, réserve | 17 | 4 | 12 | 2 | 0 |
| Tirsa, réserve | 16 | 2 | 5 | 2 | 0 |
| Hador, actif, halte autonome | 16 | 2 | 12 | 2 | 3 |
| Tirsa, active, halte autonome | 16 | 2 | 6 | 2 | 3 |
| Hador, fourrager | 16 | 1 | 8 | 2 | 3 |
| Hador, soigner | 16 | 3 | 12 | 2 | 3 |
| Hador, entraîner | 16 | 1 | 8 | 2 | 3 |

**Dix fins de tranche et dix rejeux à état identique**, zéro erreur, aucune limite d’actions ou famine dans ces cas. Aucun ajustement du contenu entre profils pour imposer des taux de réussite différents. Le héros maintenu en réserve reste une option efficace ici ; les anciennes défaites de héros engagés ne sont pas effacées de leurs rapports. Les contre-épreuves de défaite/réessai de Tazir passent dans les tests dédiés.

Preuves sous `app/work/tazir-2026-10-30/` : simulations, fixtures de halte/Tazir/choix/fin et contrôles UI. Scripts `tazir-simulations.mjs` et `tazir-ui-smoke.cjs`. **Douze vues UI Edge isolées** (1140/825/390 × plateau/halte/choix/fin), images et fontes chargées ; transition réelle de la halte à Tazir, consultation et retour au choix, décision de sortie puis reprise sans double gain. Cinq aperçus sans bouton de départ, bonne indication 3/3 chapitres, sauvegarde rapide de test strictement identique. Zéro erreur JS/HTTP et aucun débordement horizontal ; captures bureau/mobile/choix inspectées. Profil de test et origine localhost séparés de la partie utilisateur, mouvement réduit respecté. Aucun navigateur ou serveur utilisateur supposé actif.

## Limites et suite

Valeurs expérimentales et une seule graine de pilote ; aucun taux humain déduit. Réserve secondaire et catalogue de promotions toujours limités, bénédictions sans attribution canonique. Illustrations et carte de Tazir à produire dans un lot artistique explicite. Prochain lot : rendre les cinq confrontations jouables avec ordre libre et progrès persistants, en définissant les récompenses sacrées et les accès géographiques sans créer de verrou caché. Méren/Rémat et retour suivront. Sources web seulement, ZIP Windows inchangé.
