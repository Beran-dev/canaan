import { html, escapeHtml as esc } from "../dom.js";
import { LEVELS } from "../../content/objectives.js";
import { icon } from "../icons.js";
export function Header(state, { onHelp, onAudio, onMenu }) {
  const el = html(
    '<header class="game-header"><button class="wordmark" data-menu aria-label="Ouvrir le menu">CANAAN<small>LE BRONZE ET LE SEL</small></button><ol class="journey" aria-label="Étapes du voyage">' +
      LEVELS.map(
        (l, i) =>
          '<li class="' +
          (i + 1 === state.level
            ? "current"
            : i + 1 < state.level
              ? "passed"
              : "") +
          '" ' +
          (i + 1 === state.level ? 'aria-current="step"' : "") +
          '><span class="journey-mark">' +
          icon(i === 2 ? "sun" : "route") +
          "</span><span>" +
          esc(l.name) +
          "</span></li>",
      ).join("") +
      '</ol><div class="header-status"><span>Étape <b>' +
      state.level +
      "/3</b></span><span>Tour <b>" +
      state.turn +
      '</b></span></div><nav aria-label="Aide et réglages"><button class="quiet-button" data-help>Règles</button><button class="quiet-button" data-audio>Paramètres</button></nav></header>',
  );
  el.querySelector("[data-help]").onclick = onHelp;
  el.querySelector("[data-audio]").onclick = onAudio;
  el.querySelector("[data-menu]").onclick = onMenu;
  return el;
}
