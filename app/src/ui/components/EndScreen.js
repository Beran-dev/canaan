import { html } from "../dom.js";
export function EndScreen(state, { onRestart, onMenu }) {
  const won = state.phase === "won";
  const el = html(
    '<main class="end-screen"><section><p class="eyebrow">' +
      (won ? "La terre promise" : "Le voyage s’arrête ici") +
      "</p><h1>" +
      (won
        ? "Les sources de Canaan"
        : state.defeatReason === "blocked"
          ? "La caravane est bloquée"
          : "La caravane est épuisée") +
      "</h1><p>" +
      (won
        ? "Votre tribu a traversé les trois étapes. Une nouvelle vie peut commencer."
        : state.defeatReason === "blocked"
          ? "Vos membres sont engagés et aucune action ne permet d’accomplir un objectif. Le voyage prend fin."
          : "Aucun minion vivant n’est disponible pour poursuivre cette étape.") +
      '</p><div class="dialog-actions"><button class="primary-button" data-restart>Recommencer</button><button class="secondary-button" data-menu>Retour au menu</button></div></section></main>',
  );
  el.querySelector("[data-restart]").onclick = onRestart;
  el.querySelector("[data-menu]").onclick = onMenu;
  return el;
}
