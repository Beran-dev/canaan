# Musiques — révision du 24 octobre 2026

Génération : `node scripts/generate-music.mjs` (également appelée par generate-audio.mjs).

Menu : arrangement approuvé conservé dans audio-source/menu-original.wav, avec ajout d’une mélodie modale douce en quatre phrases espacées. 64 secondes, PCM16 stéréo 44,1 kHz.

Partie : remplacement des attaques pincées à chaque temps par des accords longs et superposés, un grave doux et une pulsation arrondie toutes les seize secondes. 96 secondes, PCM16 stéréo 22,05 kHz. Notes et réverbérations calculées circulairement pour préserver la boucle.

Les deux pistes visent −21 dBFS RMS, sans saturation. Aucun échantillon extérieur. Les effets sonores restent inchangés. La validation numérique ne remplace pas le retour d’écoute du joueur.

## Essai de halte et de Sarel

`halte-theme-duo-cordes-douces.mmp` et `depart-sarel.mmp` sont les projets LMMS éditables. Ils utilisent l’échantillon `instruments/steel_guitar01.ogg` livré avec LMMS. Les WAV de test dans `public/assets/scenes/` séparent la musique de halte, le motif de départ et la musique du plateau de Sarel. Les pistes de vent et d’eau proviennent d’une synthèse de bruit filtré. Vérifier les conditions de redistribution de l’échantillon avant une diffusion de ce lot.

`node scripts/generate-scene-audio.mjs` régénère les quatre fonds régionaux ajoutés et les motifs synthétisés de recrutement, famine et bilan dans `public/assets/scenes/`.
