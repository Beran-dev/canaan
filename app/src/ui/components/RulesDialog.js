import { html } from "../dom.js";
export function RulesDialog(onClose) {
  const el = html(
    '<section><p class="eyebrow">Comment jouer</p><h2>Ouvrez la route vers Canaan</h2><ol class="rules-list"><li><b>Préparez votre tour.</b> Votre main est complétée à cinq cartes. Sélectionnez un minion puis cliquez sur un objectif, ou glissez-le dessus. Au clavier : sélection avec Entrée, affectation avec 1 à 5.</li><li><b>Concentrez vos forces.</b> Chaque secondaire demande un domaine, des PV ou un nombre de minions. Un objectif occupé mais incomplet peut appliquer sa pression.</li><li><b>Jouez vos pouvoirs.</b> Les renforcements durent tout le niveau et sont épuisés après usage. Pioche et rappel vont à la défausse. Les blessures persistent.</li><li><b>Terminez le tour.</b> Les secondaires prêts sont résolus en premier. Une seule réussite donne automatiquement +1 carte. Pour plusieurs réussites, choisissez pour chacune +1 carte ou principal −1. Ensuite vient le principal, puis les pressions.</li><li><b>Avancez.</b> Validez deux secondaires aux étapes 1–2, puis trois à l’étape 3, et atteignez le seuil principal. Les épuisés reviennent au niveau suivant ; les bonus disparaissent.</li></ol><p>La victoire termine la troisième étape. La défaite survient quand aucun minion vivant utilisable ne reste, ou quand aucune action ne permet de poursuivre. Vous pouvez commencer une nouvelle partie depuis le menu.</p><button class="primary-button">Reprendre</button></section>',
  );
  el.querySelector("button").onclick = onClose;
  return el;
}
