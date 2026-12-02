# Audit des transitions et animations — 31 octobre 2026

Périmètre : application active v2, voyage et campagne. Lecture du chemin de présentation réellement appelé, du directeur, du rendu et des styles. Aucun changement du jeu, aucune simulation ni suite de tests. Les durées ci-dessous sont calculées depuis le code, pas mesurées à l’écran. L’accès navigateur ayant échoué lors de la passe précédente, ni cadence d’images ni fluidité perceptive ne sont certifiées ici.

## Verdict

Le langage matériel des jetons et parchemins a un sens. La résolution manque toutefois de hiérarchie : les petites informations prennent trop de temps, les déplacements de cartes manquent, et les événements graves sont insuffisamment distingués. Ajouter partout des animations aggraverait le problème. Priorité à une présentation plus courte et plus causale.

## Constats vérifiables

1. **Rythme ralenti globalement.** ResolutionDirector.wait multiplie toutes les attentes par deux à vitesse 1 ; getSpeed renvoie également speed/2. Les durées WAAPI et les attentes sont donc cohérentes entre elles, mais le libellé 1× masque une base lente. Affectation : 540 + 330 ms nominaux, soit 1,74 s réelles de verrouillage. Un événement commenté : 1,3 s. Remplacement d’objectif : 1,92 s. Entrée de six objectifs : 2,76 s. Ce ne sont pas des mesures de performance.

2. **Poids identique pour des enjeux différents.** RegionEffects applique le même panneau et la même attente de 650 ms aux XP individuels, soins, vivres, protections, succès, hausses de seuil et informations héroïques. Six gains individuels d’XP représentent à eux seuls 7,8 s à 1×. La résolution est séquentielle, mais chaque détail n’a pas besoin de devenir une scène.

3. **Polarité parfois fausse.** Hors blessures/famine/pression et quelques gains de protection, les événements commentés sont classés success. threshold-increased et supplies-lost sont donc valorisés comme un succès. Le titre de repli « La caravane avance » couvre aussi les XP, talents et autres événements non spécialisés. Cela brouille l’information, au-delà d’un simple défaut esthétique.

4. **Déplacements de cartes absents du chemin v2.** EffectsView possède fly et une présentation dédiée à draw/discard/exhausted/recall/shuffle. RegionEffects n’appelle pas shared.present : ces branches ne servent pas au v2. draw/discard ont seulement une attente de 90 ms nominaux ; exhausted/shuffle n’ont pas de texte dans le présentateur v2 et passent par le délai minimal. Le rendu remplace les cartes sans trajet explicatif. recall a un texte, mais aucun déplacement. Ne pas confondre code disponible et comportement intégré.

5. **Blessure insuffisamment ciblée.** L’ancre privilégie l’objectif et RegionEffects ne pose pas fx-damage-target sur le membre. Le CSS d’impact sur portrait existe dans le composant partagé, mais cette branche n’est pas appelée. Le panneau indique le nom et la cause, cependant le regard doit encore retrouver la victime dans son groupe.

6. **Fin de campagne ou défaite : changement d’écran trop tôt dans la présentation.** V2App rend CampaignStop dès que le snapshot passe en camp/campaign-complete/lost, même pendant busy. Un événement ultérieur peut donc perdre son ancre de plateau ; RegionEffects attend néanmoins sa durée normale. La séquence finale mérite une séparation explicite : conséquence sur le plateau, courte clôture, puis bilan. Le voyage attend !busy pour son écran gagné/perdu ; la campagne diffère sur ce point.

7. **Rendu intégral à chaque événement.** V2App reconstruit le shell et appelle replaceChildren, y compris pour les événements peu ou pas visibles. Cela empêche les transitions CSS de conserver naturellement un même élément entre deux valeurs et recrée la main et ses observateurs. C’est un risque de coût et de discontinuité ; aucune saccade mesurée ne peut en être déduite sans profilage.

8. **Mouvement réduit incomplet.** Le vol et l’impact du jeton disparaissent, mais l’attente de 330 ms subsiste (660 ms à 1×). L’ouverture régionale conserve son calendrier échelonné. Les flèches de main imposent behavior:smooth sans consulter la préférence. Supprimer le mouvement ne supprime donc pas toutes les attentes associées ni tous les déplacements.

## Ce qui mérite d’être conservé

- Affectation matérialisée depuis la main ou le point de lâcher, retour d’un dépôt invalide, cibles mises en évidence : ces mouvements répondent à une action.
- Résolution ordonnée et snapshots déterministes : la présentation explique des résultats établis, sans recalculer les règles.
- Panneaux flottants hors flux, emplacements réservés : le plateau ne doit pas se réorganiser pour afficher un effet.
- Commandes d’accélération et de fin immédiate ; nettoyage des effets à l’annulation.
- Parchemin narratif : papier puis texte, espace réservé, mouvement réduit. Son ouverture de 900 ms puis apparition de 400 ms a une fonction de ponctuation ; inutile d’en faire le modèle de tous les écrans.

## Corrections proposées, sans changement de règles

**Priorité 1 — comprendre les conséquences.** Corriger les couleurs et titres selon la nature de l’événement ; marquer précisément le membre blessé ; montrer son départ lorsqu’il s’épuise. Donner un lien visuel bref entre la menace et sa cible, sans annoncer à l’avance les victimes de famine. Conserver le plateau jusqu’à la fin des conséquences avant le bilan de campagne.

**Priorité 2 — rendre le tour rapide à suivre.** Réduire le cérémonial d’affectation, surtout après un dépôt déjà effectué à la souris. Grouper la présentation des XP et des mouvements de main sans modifier l’ordre des effets moteur. Donner au renouvellement une séquence courte et identifiable : main vers défausse, cinq cartes piochées, récupérations ensuite. Ne pas faire voler chaque carte pendant une seconde.

**Priorité 3 — ponctuer les changements importants.** Signaler le début du nouveau tour ; distinguer neutralisation de l’antagoniste et succès ordinaire ; faire voir l’application d’une protection préparatoire au principal et une promotion sur le membre concerné. Ajouter une courte continuité plateau → halte et halte → nouvelle région. Les menus et fiches peuvent rester directs ; aucun fondu systématique nécessaire.

## Vérification nécessaire après implémentation

Partie et stockage isolés, contrôle en mouvement aux formats bureau et étroit, à 1×/4× et mouvement réduit. Scénarios : affectation par clic/dépôt, blessure d’entrée avec protection, succès avec XP et choix, renouvellement avec récupération, épuisement du héros, changement de chapitre et victoire finale. Vérifier aussi accélération, fin immédiate et annulation sans fantôme ni panneau résiduel. Profilage seulement ensuite pour départager lenteur volontaire et coût réel du rendu.
