import { html, escapeHtml as esc } from "../dom.js";
import { complete } from "../../domain/objectives.js";
export function Resources(state, { onEndTurn, onInspectZone }) {
  const ready = state.objectives.slice(1).filter(complete).length;
  const risks = state.objectives
    .slice(1)
    .filter((o) => o.attached.length && !complete(o) && o.effect).length;
  const el = html(
    '<aside class="resources" aria-label="Commandes et réserves"><button class="primary-button end-turn" ' +
      (state.phase !== "playing" ? "disabled" : "") +
      '>Fin du tour <span>→</span></button><p class="turn-summary">' +
      (ready
        ? ready +
          " secondaire" +
          (ready > 1 ? "s" : "") +
          " prêt" +
          (ready > 1 ? "s" : "")
        : "Aucun secondaire prêt") +
      "<br>" +
      risks +
      " objectif" +
      (risks > 1 ? "s" : "") +
      ' sous pression</p><div class="piles">' +
      [
        ["deck", "Pioche"],
        ["discard", "Défausse"],
        ["exhausted", "Épuisées"],
      ]
        .map(
          ([key, label]) =>
            '<button class="pile pile-' +
            key +
            '" data-zone="' +
            key +
            '" aria-label="Voir ' +
            label +
            " : " +
            state[key].length +
            ' cartes"><span class="pile-back" aria-hidden="true">◇</span><span>' +
            label +
            "</span><b>" +
            state[key].length +
            "</b></button>",
        )
        .join("") +
      '</div><section class="journal" aria-label="Journal de partie"><h2>Journal du voyage</h2><ol>' +
      state.log
        .slice(0, 8)
        .map((e) => "<li>" + esc(e.message) + "</li>")
        .join("") +
      "</ol></section></aside>",
  );
  el.querySelector(".end-turn").onclick = onEndTurn;
  el.querySelectorAll("[data-zone]").forEach(
    (button) => (button.onclick = () => onInspectZone(button.dataset.zone)),
  );
  return el;
}
