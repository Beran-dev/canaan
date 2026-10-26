# Application active

Appliquer aussi les consignes de la racine. Cette application est indépendante du prototype historique.

## Carte du code

- src/content/v2/ : règles chiffrées, régions, caravanes, recrues, pouvoirs de soutien et difficultés.
- src/domain/v2/ : commandes, conditions, file d’effets, réactions, zones et progression. Aucune dépendance UI/application/infrastructure.
- src/application/v2/ : sessions, sauvegarde/rejeu, sélection du moteur selon difficulté, graine de départ et extraction du bilan.
- src/ui/v2/ : menu de caravane, plateau, choix, trajet, camp et bilan. styles/v2.css pour les styles spécifiques.
- src/infrastructure/ : assets et audio. public/assets/ contient les ressources distribuées.
- scripts/ et tests/v2/ : outils de contrôle, politiques de joueurs et régressions.

## Contrats essentiels

Une commande invalide doit être atomique. Ne pas muter un état d’entrée, du contenu partagé ou un aperçu de carte. Chaque carte possédée doit avoir un identifiant unique et une seule zone, même après recrutement, gain de pouvoir, famine et rejeu. Les aperçus de récompenses ne sont pas encore des cartes possédées.

Une difficulté change les aides du camp, pas les récompenses d’objectifs. La récupération des épuisés à 1 PV reste distincte des soins distribuables. Prendre les valeurs dans src/content/v2/difficulties.js ; les outils de simulation réutilisent ce catalogue.

Les optimisations sans snapshots et sans copies défensives des lectures sont réservées au banc de simulation. Garder les protections ordinaires par défaut et vérifier l’équivalence si ce chemin change.

## Vérification proportionnée, depuis app/

- Documentation/consignes : liens, cohérence, format des fichiers concernés. Aucun test de gameplay requis.
- Texte/style/composant : scénario UI touché ; fenêtre étroite si la géométrie change. Ne pas rejouer tout le voyage pour un libellé.
- Commande/effet/récompense : node --test tests/v2/<fichier-pertinent>.test.js ; ajouter les tests de sauvegarde concernés si le comportement persistant change.
- Sessions/difficulté/graine : tests/v2/run-options.test.js et tests/v2/simulation-difficulties.test.js ; compléter par les contrats de reprise touchés.
- Changement transversal ou jalon : node --test et/ou node scripts/check.mjs seulement si justifiés. Ce contrôle de syntaxe parcourt src, scripts et tests ; ne pas le traiter comme gratuit à chaque petite retouche.
- Équilibrage demandé : commencer par le scénario ou petit échantillon qui répond à la question. Annoncer avant une matrice complète. Les résultats et commandes sont conservés séparément par version de règles.

Serveur : $env:PORT='5174'; node scripts/serve.mjs en PowerShell, puis /?engine=v2. Port de test habituel : 5175. Vérifier d’abord si le serveur souhaité répond ; ne pas en dupliquer un ni arrêter un processus non identifié. Les sessions et PID de la discussion précédente ne sont pas une preuve d’état actuel.

Ne pas régénérer les fixtures simplement pour faire passer un test cassé. Expliquer le changement de règle, vérifier les parcours enregistrés et employer scripts/regenerate-fixtures.mjs si une nouvelle référence est nécessaire. Ne pas mélanger les sauvegardes/rapports d’une version antérieure avec les statistiques courantes.
