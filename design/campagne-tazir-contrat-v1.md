# Tazir — contrat de la troisième étape jouable

Extension du 30 octobre 2026, poursuivant le plan de campagne. Références : trame détaillée, secondaires des douze étapes et contrat héros. Les valeurs suivantes sont **expérimentales**, pas un catalogue final équilibré.

## Parcours et conservation

Canaan assiégée → halte → Sarel → halte → refuge de Tazir. La halte avant Tazir conserve la même règle : une activité, cohorte d’entraînement avant récupération, aucun cumul de soins/vivres automatiques. Identités, héros, XP/rareté, deux équipements, blessures, faits de Canaan/Sarel et compteur dynamique des cartes sont conservés. Usages héroïques, famine et bonus temporaires sont renouvelés à l’entrée de Tazir. Checkpoint après pioche du chapitre, même héros/bannière/graine et réessai des seules conséquences de Tazir.

Les cinq confrontations restent à accomplir avant les terres de Canaan dans la campagne cible, dans l’ordre libre prévu. Après Tazir, un **aperçu sans départ possible** présente leurs cinq enjeux. Il ne simule aucune confrontation, n’ajoute aucune récompense et ne reconstruit pas la caravane. Fin actuelle sauvegardée/exportable.

## Principal, antagoniste et secondaires

Principal **Organiser l’eau et l’abri** : influence 24, plus le modificateur de difficulté de campagne existant (+0/+2/+4). Après chaque tour sans sortie, seuil +1, maximum +4. Le canal réduit le plafond des hausses suivantes à +1 au total, sans retirer une hausse déjà acquise. Aucun dommage du principal ajouté à ce mécanisme.

Antagoniste **Le Prévôt des puits** : Science 7 et Guerre 4. Tant qu’actif, même fenêtre que les deux antagonistes antérieurs : une blessure au plus robuste du principal après ses dangers, uniquement si ce groupe contient encore un membre. Neutralisation facultative : +2 vivres et fait de fin de remise des noms ; menace retirée immédiatement, récompense unique. Réussir le refuge sans le neutraliser est possible et ne raconte pas sa chute. Son opposition demeure un fait narratif, sans sanction cachée prolongée.

| Secondaire | Condition | Gain | Danger local |
| --- | --- | --- | --- |
| Le canal envasé | Travail 5 | Préparatif Canal, fait de canal dégagé | Après deux tours occupés, seuil local +1, maximum +2 |
| La cour des lessives | Science 4 | Quatre soins aux participants survivants, maximum deux chacun | Aucun |
| Les paniers du jardin | Travail 4 | Quatre vivres partagés | Aucun |
| L’atelier des outres, exceptionnel | Travail 9, Science 5, au moins deux membres | Six vivres transportables et fait des outres réparées | Incomplet : une blessure au plus robuste de ce seul groupe |

Canal et atelier portent le tag Ouvrage pour les talents qui le lisent. Quatre secondaires fixes, réserve toujours vide dans ce lot ; pas de boucle de ravitaillement ou de cinquième place. Le préparatif Canal est facultatif, sans prérequis du principal. Pas de nouvelle bénédiction, recrutement, équipement ou dette cachée introduit par le chapitre.

## Choix de sortie et faits

Après l’XP et les promotions du principal : partager une part des dépôts (+3 vivres, dans la capacité) ou soutenir les distributeurs (−2 vivres, quatre soins aux participants survivants du principal, maximum deux chacun). La seconde option n’existe que si les vivres sont payables et qu’un participant est blessé. Les coûts et bénéficiaires sont annoncés ; refus des soins restants possible, sans remboursement ni nouvelle activité de halte. Faits distincts conservés. Aucun avantage futur non affiché n’est appliqué.

Si le gain de vivres est la seule possibilité, il est automatique, sans acquittement. Pas de mort inventée de civil ni d’appropriation des réserves du refuge dans le récit. Le choix initial de Sarel sur la digue reste conservé et indépendant.

## Interface et sauvegarde

Règles `campaign.3-tazir-dev`. Enveloppe et emplacement de campagne conservés, refus atomique des sauvegardes `campaign.2-heroes-dev` et antérieures, données archivées avant remplacement confirmé ; pas de migration silencieuse des anciennes fins de tranche en halte. Voyage rapide journey.11 inchangé.

Les écrans de halte et le total de chapitres lisent désormais le catalogue. Le menu annonce les trois chapitres réellement jouables ; la fin décrit Tazir et présente les cinq destinations comme non encore jouables. Aucun bouton ne permet de perdre la caravane pour les atteindre. Les portraits héroïques récents sont conservés. Ce lot ne produit ni carte finale ni illustration dédiée de Tazir, ni archive Windows.
