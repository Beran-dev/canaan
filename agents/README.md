# Agents du projet Canaan

L’agent principal suit AGENTS.md et coordonne la mission ; les rôles spécialisés sont des fichiers de projet dans .codex/agents/. Aucun agent n’a été démarré pour créer ces fichiers. Aucun modèle, effort de raisonnement, permission, serveur MCP ou degré de parallélisme n’est imposé : les préférences du parent sont conservées.

| Rôle | Mission et périmètre privilégié |
|---|---|
| canaan_gameplay | Règles, contenu, coûts/récompenses et décisions de design ; design/ et app/src/content/v2/ |
| canaan_engine | Commandes, file d’effets, invariants, sessions, sauvegarde et rejeu |
| canaan_interface | Plateau et choix, lisibilité, animations, responsive et bilan |
| canaan_art_audio | DA validée, illustrations, intégration des assets et audio |
| canaan_simulation | Profils, expériences comparables, diagnostic des blocages et rapports |

## Mode d’emploi

Pour une reprise légère : demander « Reprends le projet en lisant AGENTS.md et plans/etat_actuel.md, puis traite la priorité choisie de TODO.md. » Ne pas recopier tout l’historique de la conversation.

Pour une mission spécialisée : « Confie à canaan_engine l’ajout de [fonction], limité à [fichiers], en préservant [invariants], avec [tests ciblés] et un compte rendu. » Pour une analyse de design, canaan_gameplay peut travailler sans modifier le code. Pour une passe d’équilibrage, canaan_simulation reçoit les versions de règles, scénarios et métriques précis.

Si le client expose les agents personnalisés, employer ces noms. Si les outils de la session n’offrent pas ce mécanisme, ne pas inventer un paramètre d’outil : utiliser le fichier TOML comme fiche de mission et transmettre ses consignes à un sous-agent autorisé, ou les appliquer dans l’agent principal. Des fichiers préparés ne prouvent pas que des agents ont été chargés ou lancés par le client.

## Contrat de délégation

Transmettre : objectif concret, état/version utile, fichiers possédés, règles à préserver, livrable et budget de vérification. Un spécialiste ne modifie pas les fichiers d’un autre sans coordination. Le coordinateur intègre les résultats, traite les désaccords et évite de refaire les mêmes contrôles. Choisir une équipe seulement si la tâche et l’autorisation le justifient ; la présence des cinq rôles ne demande pas de les lancer ensemble.

## Sources de configuration

Format vérifié le 25 octobre 2026 : fichiers TOML de projet avec name, description et developer_instructions, suivant la [documentation officielle des sous-agents](https://learn.chatgpt.com/docs/agent-configuration/subagents). Les [consignes AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) servent à transmettre les conventions du dépôt. Ces sources documentent le format, pas l’activation effective dans une session donnée.

Validation effectuée : cinq fichiers TOML analysés, champs et noms vérifiés, neuf liens locaux contrôlés dans les documents de reprise. Aucun agent, test de gameplay ou simulation lancé.
