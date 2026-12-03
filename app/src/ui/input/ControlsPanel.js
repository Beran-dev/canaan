// Paramètres › Contrôles: every action with its two keyboard keys and its gamepad
// button. A cell waits for the next key or button; Suppr clears a key.
import { html, escapeHtml as esc } from "../dom.js";
import { ACTIONS } from "./bindings.js";
import { controls } from "./controls.js";
import { keyLabel, buttonLabel } from "./labels.js";

const ESSENTIAL = ["up", "down", "left", "right", "confirm", "cancel"];
const CAPTURE_TIMEOUT = 7000;
const FAMILY_NAMES = { playstation: "manette PlayStation", xbox: "manette Xbox", generic: "manette" };

/**
 * @param {{ capture: (kind:"key"|"pad", done:(value:any)=>void) => void, stopCapture: () => void }} input
 * @param {() => void} onBack back to the general settings
 */
export function ControlsPanel(input, onBack) {
  const el = html(
    '<section class="controls-panel"><h2>Contrôles</h2>' +
      '<p class="controls-intro">La souris fonctionne toujours. Choisissez une case puis appuyez sur la nouvelle touche ou le nouveau bouton ; <kbd>Suppr</kbd> efface une touche.</p>' +
      '<p class="controls-pad" data-pad-status></p>' +
      '<div class="controls-table-wrap"><table class="controls-table"><thead><tr><th scope="col">Action</th><th scope="col">Clavier 1</th><th scope="col">Clavier 2</th><th scope="col">Manette</th></tr></thead><tbody></tbody></table></div>' +
      '<p class="controls-notice" role="status" aria-live="polite" data-notice></p>' +
      '<div class="dialog-actions"><button type="button" class="secondary-button" data-reset>Réinitialiser</button><button type="button" class="primary-button" data-back>Retour</button></div>' +
    "</section>",
  );
  const body = el.querySelector("tbody");
  const notice = el.querySelector("[data-notice]");
  let waiting = null; // { action, slot, timer }
  let capturedAt = 0;

  let group = "";
  for (const action of ACTIONS) {
    if (action.group !== group) {
      group = action.group;
      body.append(html(`<tr class="controls-group"><th colspan="4" scope="colgroup">${esc(group)}</th></tr>`));
    }
    const row = html(`<tr><th scope="row">${esc(action.label)}</th></tr>`);
    for (const slot of ["key1", "key2", "pad"])
      row.append(html(`<td><button type="button" class="binding-button" data-action="${action.id}" data-slot="${slot}"></button></td>`));
    body.append(row);
  }

  const say = (text, tone = "") => {
    notice.textContent = text;
    notice.dataset.tone = tone;
  };

  function paint() {
    const { layout, family } = controls.context("keyboard");
    const bindings = controls.bindings;
    for (const button of el.querySelectorAll(".binding-button")) {
      const { action, slot } = button.dataset;
      const value = bindings[action][slot];
      const isWaiting = waiting?.action === action && waiting?.slot === slot;
      button.classList.toggle("is-waiting", isWaiting);
      button.classList.toggle("is-empty", value === null && !isWaiting);
      const label = ACTIONS.find((a) => a.id === action).label;
      if (isWaiting) {
        button.textContent = slot === "pad" ? "Bouton ?" : "Touche ?";
        button.setAttribute("aria-label", `${label} : en attente`);
      } else {
        const text = value === null ? "—" : slot === "pad" ? buttonLabel(value, family) : keyLabel(value, layout);
        button.textContent = text;
        button.setAttribute("aria-label", `${label}, ${slot === "pad" ? "manette" : slot === "key1" ? "clavier 1" : "clavier 2"} : ${value === null ? "aucune" : text}`);
      }
    }
    const pad = el.querySelector("[data-pad-status]");
    pad.textContent = controls.padName
      ? `Manette détectée : ${FAMILY_NAMES[family]}. Croix et stick gauche déplacent toujours le curseur.`
      : "Aucune manette détectée : branchez-la puis appuyez sur un de ses boutons.";
    const missing = ESSENTIAL.filter((id) => !bindings[id].key1 && !bindings[id].key2).map((id) => ACTIONS.find((a) => a.id === id).label);
    if (missing.length && !waiting) say(`Attention : aucune touche pour ${missing.join(", ")}.`, "warning");
  }

  function stop() {
    if (!waiting) return;
    clearTimeout(waiting.timer);
    waiting = null;
    input.stopCapture();
  }

  function start(button) {
    stop();
    const { action, slot } = button.dataset;
    const kind = slot === "pad" ? "pad" : "key";
    const label = ACTIONS.find((a) => a.id === action).label;
    waiting = { action, slot, timer: setTimeout(() => { stop(); paint(); say("Aucune touche reçue : rien n’a changé."); button.focus(); }, CAPTURE_TIMEOUT) };
    say(kind === "pad"
      ? `${label} : appuyez sur un bouton de la manette (une touche du clavier annule).`
      : `${label} : appuyez sur la nouvelle touche, ou Suppr pour l’effacer.`);
    paint();
    input.capture(kind, (value) => {
      clearTimeout(waiting?.timer);
      waiting = null;
      capturedAt = performance.now();
      if (value === undefined) { say("Saisie annulée."); paint(); button.focus(); return; }
      if (kind === "key" && value === "Delete") value = null;
      const result = controls.assign(action, slot, value);
      if (result.error) say(result.error, "warning");
      else if (result.movedFrom) say(`${label} reprend cette commande, retirée de « ${result.movedFrom} ».`, "info");
      else say(value === null ? `${label} : touche effacée.` : `${label} : commande enregistrée.`);
      paint();
      // The next frame: the key that ended the capture must not also press the button.
      requestAnimationFrame(() => button.focus());
    });
  }

  el.addEventListener("click", (event) => {
    const button = event.target.closest(".binding-button");
    if (!button || performance.now() - capturedAt < 400) return; // Space clicks on release
    if (waiting?.action === button.dataset.action && waiting?.slot === button.dataset.slot) { stop(); say("Saisie annulée."); paint(); return; }
    start(button);
  });
  el.querySelector("[data-reset]").onclick = () => {
    stop();
    controls.reset();
    say("Commandes d’origine rétablies.");
    paint();
  };
  el.querySelector("[data-back]").onclick = () => { stop(); onBack(); };

  const unsubscribe = controls.subscribe((reason) => { if (reason !== "mode") paint(); });
  // Detach once the dialog shows something else.
  const observer = new MutationObserver(() => {
    if (el.isConnected) return;
    stop();
    unsubscribe();
    observer.disconnect();
  });
  queueMicrotask(() => {
    if (!el.parentNode) return;
    observer.observe(el.parentNode, { childList: true });
    el.closest("dialog")?.addEventListener("close", () => { stop(); paint(); }, { once: true });
  });

  say("");
  paint();
  return el;
}
