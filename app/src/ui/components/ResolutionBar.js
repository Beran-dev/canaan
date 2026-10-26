import { html, escapeHtml as esc } from "../dom.js";
import { LEVELS } from "../../content/objectives.js";
export function ResolutionBar(state, { busy, onChoose, onContinue }) {
  if (busy || state.phase !== "between-levels")
    return html("<div hidden></div>");
  let content;
  if (busy)
    content =
      '<div class="resolution-status" role="status"><span class="resolution-indicator" aria-hidden="true"></span><b>Résolution en cours</b><span>Suivez les effets sur le plateau.</span></div>';
  else if (state.phase === "rewards")
    content =
      '<div class="decision-heading"><small>Récompense · ' +
      state.rewards.length +
      " choix restant" +
      (state.rewards.length > 1 ? "s" : "") +
      "</small><h2>" +
      esc(state.rewards[0].title) +
      '</h2></div><div class="inline-choices"><button class="choice-inline" data-choice="draw"><b>+1 carte</b><span>Piocher immédiatement</span></button><button class="choice-inline" data-choice="reduce-main"><b>Principal −1</b><span>Réduire son seuil de base</span></button></div>';
  else if (state.phase === "between-levels")
    content =
      '<div class="decision-heading"><small>Étape ' +
      state.level +
      " / 3 · Cartes épuisées récupérées</small><h2>" +
      esc(LEVELS[state.level - 1].name) +
      '</h2><p>Les bonus précédents prennent fin ; les blessures des survivants restent.</p></div><button class="primary-button" data-continue>Avancer →</button>';
  else
    content =
      '<div class="resolution-status"><b>Préparez votre tour</b><span>Les effets seront résolus dans l’ordre.</span></div>';
  const el = html(
    '<section class="resolution-bar ' +
      (!busy && ["rewards", "between-levels"].includes(state.phase)
        ? "has-decision"
        : "") +
      '" aria-label="Déroulement du tour">' +
      content +
      "</section>",
  );
  el.querySelectorAll("[data-choice]").forEach(
    (b) => (b.onclick = () => onChoose(b.dataset.choice)),
  );
  el.querySelector("[data-continue]")?.addEventListener("click", onContinue);
  el.dataset.busy = String(busy);
  return el;
}
