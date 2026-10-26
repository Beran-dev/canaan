# Audio du MVP

- Menu : musique précédemment validée, inchangée.
- Partie : `journey.wav`, composition originale de 64 secondes, cordes pincées, basse et touches métalliques. Boucle avec une respiration à la jonction.
- 26 effets PCM mono : sélection, annulation, erreur, cartes, blessure, épuisement, trois renforts, pouvoirs, pression, récupération, objectifs, récompense, étape, tour et conclusions.
- Sources reproductibles : `node app/scripts/generate-audio.mjs` depuis la racine. Aucun échantillon externe ; génération mathématique de tous les nouveaux fichiers.
- Matières suggérées par synthèse, sans prétendre à des enregistrements de papier, bois ou bronze.
- Lecture des effets sur les événements successifs ; petites variations sur les mouvements de cartes, maximum huit voix, coupure lors du saut des animations.
- Musiques croisées sur 650 ms ; positions de lecture conservées. Pause des musiques et arrêt des effets quand l’onglet est masqué. La musique s’efface sur l’écran de fin.
- Réglages persistants, musique et effets séparés, bouton de préécoute.

Validation : tests des transitions/mute/visibilité, correspondance des domaines français, structure et marge avant saturation des WAV ; chargement navigateur et affectation sans erreur console. Ces contrôles techniques ne remplacent pas une écoute humaine.

À poursuivre : validation artistique et mixage avec les testeurs ; ambiances par lieu ; éventuel remplacement des textures synthétiques par prises acoustiques ; compression des WAV pour diffusion.
