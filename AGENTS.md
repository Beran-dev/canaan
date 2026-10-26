# Canaan — consignes de travail

Objectif : un jeu de caravanes jouable et convivial, montrable à des testeurs. Répondre en français. Le code actif est dans app/ ; prototype/ est une archive indépendante.

## Reprise légère

1. Lire plans/etat_actuel.md et les priorités de TODO.md. Lire les sections utiles de design/regles-v2.md et app/ARCHITECTURE.md selon la mission.
2. Vérifier les fichiers concernés et l’état Git sans réinitialiser le travail existant. Une grande partie de app/ peut être non suivie : ce n’est pas une autorisation de supprimer ou recréer ces fichiers.
3. Ne pas reconstituer tout l’historique ni lancer les tests pour simplement prendre connaissance du projet. Les anciennes dates, cases non cochées et statistiques sont parfois historiques.
4. En cas de divergence, suivre la dernière décision utilisateur ; confronter les règles actuelles au code et signaler le désaccord. Ne pas réintroduire une règle abandonnée depuis un ancien document.

## Préférences du porteur du projet

- Travailler par lots cohérents, même importants. Avant un travail susceptible de beaucoup consommer, annoncer son périmètre, ses simulations/vérifications et pourquoi il est utile. Ne pas inventer une estimation de crédits.
- Cet avertissement est informatif : ne pas redemander l’autorisation pour une action déjà autorisée. Demander un arbitrage si une proposition remet en cause une règle validée.
- Vérifier ce qui a changé. Réserver la suite complète, les audits généraux et les matrices de centaines de parties aux changements transversaux ou jalons qui les justifient. Ne pas répéter une vérification réussie sans nouveau motif.
- Rendre compte du résultat, des contrôles réellement faits et des limites importantes. Les simulations ne prouvent ni le plaisir, ni la rétention, ni les taux de victoire humains.

## Décisions à préserver

- Cinq étapes par voyage, sept régions et quatre parcours fixes actuellement.
- Affectations irréversibles ; pas de repli. Aucun plafond de participants aux objectifs ; minimums possibles.
- Famine : pertes définitives 1, 2, 4… sans annoncer les victimes ; compteur remis à zéro uniquement au changement de région.
- Blessures et équipements persistent. Renforcements et pouvoirs épuisés récupérés à la région suivante. Ne pas confondre bonus régional et amélioration permanente de campagne.
- Main défaussée puis repiochée à cinq ; récupérations de résolution ajoutées après. Recrues et pouvoirs gagnés rejoignent la défausse.
- Choix de cartes représentés par des cartes, avec refus et consultation du plateau pour les offres facultatives. Un gain automatique ne demande pas d’acquittement.
- Résolution de gauche à droite, effets successifs et panneaux flottants hors flux du DOM. Éviter redimensionnements et défilement du plateau ; cartes superposables et mises au premier plan au survol.
- Pouvoirs globaux : double-clic ou dépôt sur le plateau ; pouvoirs ciblés : clic puis objectif ou glisser-déposer.

## Architecture et preuves

- Modules ES natifs, sans dépendance d’exécution externe. Domaine déterministe sans DOM/audio ; UI sans mutation directe du moteur.
- Sauvegarde et rejeu incluent graine et difficulté. Une évolution incompatible exige de versionner les règles ; conserver les anciennes sauvegardes plutôt que les migrer silencieusement.
- Nombre de cartes dynamique : utiliser state.cardCount, en incluant burned pour la conservation ; ne pas figer les invariants à 17.
- Les faits opérationnels se vérifient : ne pas supposer un serveur actif ni un accès navigateur. Préserver la partie utilisateur ; utiliser un serveur et une sauvegarde de test séparés.
- Ne pas modifier les fichiers du prototype ni les assets validés pour corriger le jeu courant sans raison explicite.

## Rôles spécialisés et délégation

Les profils sont dans .codex/agents/ ; leur guide est agents/README.md. Ne pas lancer systématiquement une équipe : la présence de ces fichiers n’est pas une demande de délégation. Utiliser un spécialiste sur demande ou selon une autorisation applicable, avec périmètre et vérifications annoncés. Ne pas imposer de modèle, augmenter les permissions, ou multiplier les sous-agents pour une petite mission.

Avant toute délégation : transmettre une question précise, les fichiers autorisés, les invariants et le livrable attendu. Éviter deux auteurs simultanés sur le même fichier. Le coordinateur intègre et vérifie les résultats une seule fois ; les spécialistes ne relancent pas chacun la suite ou la matrice entière.

À la fin d’un lot significatif, actualiser plans/etat_actuel.md et TODO.md ; consigner seulement les preuves utiles dans plans/region_v2_livraison.md. Ne pas faire de commit global, de reset ou de nettoyage massif non demandé.
