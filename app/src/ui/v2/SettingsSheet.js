// Paramètres, in game: one parchment with tabs along the top (Son, Jeu, Commandes),
// laid out like the home screen's Options. The panel keeps its height from tab to tab.
import { html, escapeHtml as esc, closeButton } from "../dom.js";
import { ControlsPanel } from "../input/ControlsPanel.js";
import { launcherHost } from "./TitleStage.js";

/** Full screen: through the Windows launcher when the game runs inside it, else the page itself. */
function fullscreenControl() {
  const host = launcherHost()?.fullscreen;
  if (host) return host;
  if (!document.fullscreenEnabled) return null;
  return {
    get: () => Boolean(document.fullscreenElement),
    set: (on) => (on ? document.documentElement.requestFullscreen?.({ navigationUI: "hide" }) : document.exitFullscreen?.())?.catch?.(() => {}),
  };
}

const TABS = [
  { id: "sound", label: "Son" },
  { id: "game", label: "Jeu" },
  { id: "controls", label: "Commandes" },
];
let lastTab = "sound";

/**
 * @param {object} o
 * @param {{ preferences: { muted: boolean, music: number, effects: number }, configure: (p: object) => void, unlock: () => void, play: (id: string) => void }} o.audio
 * @param {object} o.input the game's input controller (key capture for Commandes)
 * @param {number} o.speed current animation speed
 * @param {(speed: number) => void} o.onSpeed
 * @param {() => void} o.onGuide replays the first-turn guide
 * @param {() => void} o.onClose
 * @param {string} [o.info] the current run (difficulty and seed), shown under Jeu
 * @param {() => void} [o.onQuit] in a game: save, then back to the home menu (shown under every tab)
 * @param {string} [o.tab] tab to open ("sound", "game" or "controls"); the last one by default
 */
export function SettingsSheet({ audio, input, speed, onSpeed, onGuide, onClose, onQuit, info = "", tab = lastTab }) {
  const p = audio.preferences;
  const screen = fullscreenControl();
  const percent = (value) => Math.round(value * 100);
  const el = html(
    '<section class="settings-sheet"><h2>Paramètres</h2>' +
      '<div class="settings-tabs" role="tablist" aria-label="Catégories de paramètres">' +
        TABS.map((t) => `<button type="button" role="tab" id="settings-tab-${t.id}" aria-controls="settings-panel-${t.id}" data-tab="${t.id}">${t.label}</button>`).join("") +
      "</div>" +
      '<div class="settings-panel" role="tabpanel" id="settings-panel-sound" aria-labelledby="settings-tab-sound">' +
        `<label class="settings-option"><input type="checkbox" data-sound ${p.muted ? "" : "checked"}><span class="settings-text"><strong>Sons et musique</strong><small>Décochée, Canaan reste silencieux : musique et effets.</small></span></label>` +
        `<label class="settings-option settings-option--range"><span class="settings-text"><strong>Volume de la musique</strong></span><input type="range" min="0" max="100" data-volume="music" value="${percent(p.music)}"><output data-output="music">${percent(p.music)} %</output></label>` +
        `<label class="settings-option settings-option--range"><span class="settings-text"><strong>Volume des effets</strong></span><input type="range" min="0" max="100" data-volume="effects" value="${percent(p.effects)}"><output data-output="effects">${percent(p.effects)} %</output></label>` +
        '<div class="settings-actions"><button type="button" class="settings-button" data-preview>Tester les effets</button></div>' +
      "</div>" +
      '<div class="settings-panel" role="tabpanel" id="settings-panel-game" aria-labelledby="settings-tab-game" hidden>' +
        (screen ? `<label class="settings-option"><input type="checkbox" data-fullscreen ${screen.get() ? "checked" : ""}><span class="settings-text"><strong>Plein écran</strong><small>Cochée, Canaan occupe tout l’écran. Touche F11 ou Échap maintenue pour en sortir.</small></span></label>` : "") +
        '<label class="settings-option settings-option--select"><span class="settings-text"><strong>Vitesse des animations</strong><small>Déplacements des cartes et résolution des effets.</small></span>' +
          '<select data-speed><option value="1">Normale ×1</option><option value="2">Rapide ×2</option><option value="4">Très rapide ×4</option></select></label>' +
        '<div class="settings-option settings-option--action"><span class="settings-text"><strong>Guide du premier tour</strong><small>Les bulles qui présentent le plateau, la main et la fin du tour.</small></span><button type="button" class="settings-button" data-guide>Revoir le guide</button></div>' +
        (info ? `<p class="settings-info"><strong>Partie en cours</strong> ${esc(info)}</p>` : "") +
      "</div>" +
      '<div class="settings-panel settings-panel--controls" role="tabpanel" id="settings-panel-controls" aria-labelledby="settings-tab-controls" hidden></div>' +
      (onQuit ? '<div class="settings-quit"><p>La partie est enregistrée après chaque action. Pour la reprendre : Jouer, le même profil, puis Reprendre.</p><button type="button" class="settings-button settings-quit-button" data-quit>Sauvegarder et quitter</button></div>' : "") +
    "</section>",
  );
  el.append(closeButton(onClose));

  // Son
  el.querySelector("[data-sound]").onchange = (e) => audio.configure({ muted: !e.target.checked });
  for (const range of el.querySelectorAll("[data-volume]")) {
    range.oninput = () => {
      audio.configure({ [range.dataset.volume]: Number(range.value) / 100 });
      el.querySelector(`[data-output="${range.dataset.volume}"]`).textContent = `${range.value} %`;
    };
  }
  el.querySelector("[data-preview]").onclick = () => { audio.unlock(); audio.play("science"); };

  // Jeu
  const fullscreenBox = el.querySelector("[data-fullscreen]");
  if (fullscreenBox) {
    fullscreenBox.onchange = () => screen.set(fullscreenBox.checked);
    // The tick follows the window (F11, Escape held…) while the sheet is open.
    const docs = launcherHost() ? [document, window.parent.document] : [document];
    const sync = () => {
      if (!el.isConnected) return docs.forEach((d) => d.removeEventListener("fullscreenchange", sync));
      fullscreenBox.checked = screen.get();
    };
    docs.forEach((d) => d.addEventListener("fullscreenchange", sync));
  }
  const select = el.querySelector("[data-speed]");
  select.value = String(speed);
  select.onchange = () => onSpeed(Number(select.value));
  el.querySelector("[data-guide]").onclick = onGuide;
  if (onQuit) el.querySelector("[data-quit]").onclick = onQuit;

  // Commandes: the panel is built when its tab opens and dropped when it closes,
  // so a key capture never outlives its tab.
  const controlsHost = el.querySelector(".settings-panel--controls");
  const showControls = (on) => {
    if (on && !controlsHost.firstChild) controlsHost.append(ControlsPanel(input, () => {}));
    if (!on) controlsHost.replaceChildren();
  };

  const tabs = [...el.querySelectorAll('[role="tab"]')];
  const show = (id) => {
    lastTab = id;
    for (const t of tabs) {
      const on = t.dataset.tab === id;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      el.querySelector("#" + t.getAttribute("aria-controls")).hidden = !on;
    }
    showControls(id === "controls");
  };
  for (const t of tabs) {
    t.onclick = () => { if (t.getAttribute("aria-selected") !== "true") audio.play?.("select"); show(t.dataset.tab); };
    // Keyboard and gamepad move the focus along the tabs: the tab under it opens.
    // (Not while the dialog opens: it focuses its first button, whichever tab is open.)
    t.addEventListener("focus", () => { if (armed && t.getAttribute("aria-selected") !== "true") show(t.dataset.tab); });
  }
  let armed = false;
  queueMicrotask(() => { armed = true; });
  show(TABS.some((t) => t.id === tab) ? tab : "sound");
  return el;
}

/** After the dialog opens (it focuses its first button): focus the open tab instead. */
export function focusOpenTab(el) {
  el.querySelector('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
}
