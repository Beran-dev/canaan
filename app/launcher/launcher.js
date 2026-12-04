// Canaan launcher: title screen shown before the game (Windows launcher or any browser).
// It only reads the game's saves and shares the game's audio preferences; it never writes a save.
import { actionForKey, actionForButton } from "../src/ui/input/bindings.js";
import { controls } from "../src/ui/input/controls.js";
import { GamepadReader } from "../src/ui/input/Gamepad.js";
import { ControlsPanel } from "../src/ui/input/ControlsPanel.js";
import { TUTORIAL_KEY } from "../src/ui/tutorial/steps.js";

const AUDIO_KEY = "canaan.audio.v1"; // shared with src/infrastructure/preferences.js
const LAUNCHER_KEY = "canaan.launcher.v1";
const SPEED_KEY = "canaan.animation-speed"; // read by src/ui/v2/V2App.js
const SAVE_KEYS = { campaign: "canaan.v2.campaign-save", journey: "canaan.v2.journey-save" };
const GAME_URL = "../?engine=v2";
const ASSETS = "../public/assets/";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp01 = (value, fallback) => (Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function readJson(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode must not block the launcher */ }
}

// ---------- Preferences ----------
const prefs = {
  get audio() {
    const p = readJson(AUDIO_KEY) ?? {};
    return {
      muted: typeof p.muted === "boolean" ? p.muted : false,
      music: clamp01(p.music, 0.35),
      effects: clamp01(p.effects, 0.3),
    };
  },
  setAudio(patch) { writeJson(AUDIO_KEY, { ...this.audio, ...patch }); },
  get launcher() {
    const p = readJson(LAUNCHER_KEY) ?? {};
    return { fullscreen: typeof p.fullscreen === "boolean" ? p.fullscreen : true };
  },
  setLauncher(patch) { writeJson(LAUNCHER_KEY, { ...this.launcher, ...patch }); },
  get speed() {
    const value = Number(readJson(SPEED_KEY));
    return [1, 2, 4].includes(value) ? value : 1;
  },
  setSpeed(value) { writeJson(SPEED_KEY, value); },
  get guide() { return readJson(TUTORIAL_KEY)?.status ?? null; },
  replayGuide() { writeJson(TUTORIAL_KEY, { version: 1, status: "replay" }); },
};

// ---------- Audio ----------
const music = new Audio(ASSETS + "menu.wav");
music.loop = true;
music.preload = "auto";
music.volume = 0;
let fadeTimer = 0;
let musicWanted = false;

function fadeMusic(target, duration = 1200, then) {
  clearInterval(fadeTimer);
  const start = music.volume;
  const began = performance.now();
  fadeTimer = setInterval(() => {
    const t = Math.min(1, (performance.now() - began) / duration);
    music.volume = start + (target - start) * t;
    if (t >= 1) { clearInterval(fadeTimer); then?.(); }
  }, 30);
}
function startMusic() {
  const { muted, music: level } = prefs.audio;
  if (muted || document.hidden || document.body.classList.contains("in-game")) return;
  musicWanted = true;
  music.play().then(() => fadeMusic(level, 2200)).catch(() => {
    // Autoplay blocked (regular browser): start on the first gesture.
    const resume = () => { removeEventListener("pointerdown", resume, true); removeEventListener("keydown", resume, true); startMusic(); };
    addEventListener("pointerdown", resume, true);
    addEventListener("keydown", resume, true);
  });
}
function stopMusic(duration = 700) {
  musicWanted = false;
  fadeMusic(0, duration, () => music.pause());
}

const effects = {};
function sound(name, gain = 1) {
  const { muted, effects: level } = prefs.audio;
  if (muted || !level) return;
  const base = (effects[name] ??= new Audio(ASSETS + "audio/" + name + ".wav"));
  const voice = base.cloneNode();
  voice.volume = Math.min(1, level * gain);
  voice.play().catch(() => {});
}

// ---------- Title and menu ----------
function forgeTitle() {
  const holder = $(".brand-letters");
  holder.replaceChildren(...[...holder.textContent].map((char, i) => {
    const span = document.createElement("span");
    span.className = "letter";
    span.style.setProperty("--i", i);
    span.textContent = char;
    span.addEventListener("animationend", () => {
      // Let the parent glint sweep across the finished word.
      span.style.cssText = "opacity:1;transform:none;filter:none;animation:none;";
      if (i === holder.childElementCount - 1) holder.replaceChildren(holder.textContent);
    }, { once: true });
    return span;
  }));
}

const items = $$(".menu-item");
items.forEach((item, i) => item.style.setProperty("--i", i));
let current = 0;
function select(index, { silent = false, focus = true } = {}) {
  const next = (index + items.length) % items.length;
  if (next !== current && !silent) sound("select", 0.55);
  current = next;
  items.forEach((item, i) => item.classList.toggle("is-current", i === current));
  if (focus) items[current].focus({ preventScroll: true });
}
items.forEach((item, i) => {
  item.addEventListener("pointerenter", () => select(i, { focus: false }));
  item.addEventListener("focus", () => select(i, { silent: true, focus: false }));
  item.addEventListener("click", () => activate(item.dataset.action));
});

function describeSaves() {
  const hint = $("[data-save-hint]");
  const found = [];
  for (const [mode, key] of Object.entries(SAVE_KEYS)) {
    try { if (localStorage.getItem(key)) found.push(mode); } catch { /* ignore */ }
  }
  if (!found.length) return;
  hint.classList.add("has-save");
  hint.textContent = found.length === 2
    ? "Une campagne et un voyage vous attendent"
    : found[0] === "campaign" ? "Une campagne vous attend" : "Un voyage vous attend";
}

async function showVersion() {
  try {
    const response = await fetch("../package.json", { cache: "no-store" });
    const { version } = await response.json();
    if (!version) return;
    $("[data-version]").textContent = "Version " + version;
    $("[data-version-long]").textContent = "Version " + version + " — version testeurs";
  } catch { /* the version is decorative */ }
}

// ---------- Panels ----------
let openPanel = null;
let lastFocus = null;
function showPanel(id) {
  const panel = $("#panel-" + id);
  lastFocus = document.activeElement;
  openPanel = panel;
  panel.hidden = false;
  document.body.classList.add("panel-open");
  $("#launcher").inert = true;
  sound("unlock", 0.5);
  if (id === "options") { syncOptions(); showTab(currentTab, { focus: true }); }
  else (panel.querySelector("input, button") ?? panel).focus();
}
function closePanel() {
  if (!openPanel) return;
  if (remap.capturing) { remap.stopCapture(); return; } // the key only ends the capture
  dropControlsPanel();
  openPanel.hidden = true;
  openPanel = null;
  document.body.classList.remove("panel-open");
  $("#launcher").inert = false;
  sound("cancel", 0.5);
  (lastFocus ?? items[current]).focus({ preventScroll: true });
}
$$("[data-close]").forEach((button) => button.addEventListener("click", closePanel));
$$(".panel").forEach((panel) => panel.addEventListener("pointerdown", (e) => { if (e.target === panel) closePanel(); }));

// ---------- Options: tabs ----------
const TABS = $$('[role="tab"]');
let currentTab = "display";
function showTab(id, { focus = false } = {}) {
  currentTab = id;
  for (const tab of TABS) {
    const on = tab.dataset.tab === id;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    $("#" + tab.getAttribute("aria-controls")).hidden = !on;
  }
  if (id === "controls") mountControlsPanel(); else dropControlsPanel();
  if (focus) TABS.find((t) => t.dataset.tab === id).focus({ preventScroll: true });
}
function stepTab(delta) {
  const index = TABS.findIndex((t) => t.dataset.tab === currentTab);
  const next = TABS[(index + delta + TABS.length) % TABS.length];
  sound("select", 0.55);
  showTab(next.dataset.tab, { focus: true });
}
TABS.forEach((tab) => tab.addEventListener("click", () => { if (tab.dataset.tab !== currentTab) sound("select", 0.55); showTab(tab.dataset.tab, { focus: true }); }));

// ---------- Options: controls (same panel as the game's Paramètres › Contrôles) ----------
// Remapping takes the next key or gamepad button before anything else sees it.
const remap = {
  capturing: null,
  release: null,
  capture(kind, done) {
    this.stopCapture();
    this.capturing = { kind, done };
    if (kind === "pad")
      this.release = pad.captureNext((button, gamepad) => { this.capturing = null; this.release = null; controls.setPad(gamepad); done(button); });
  },
  stopCapture() {
    this.release?.();
    this.release = null;
    this.capturing = null;
  },
};
addEventListener("keydown", (e) => {
  if (!remap.capturing || e.repeat) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const { kind, done } = remap.capturing;
  remap.stopCapture();
  done(kind === "key" ? e.code : undefined);
}, true);
let controlsPanel = null;
function mountControlsPanel() {
  if (controlsPanel) return;
  controlsPanel = ControlsPanel(remap, closePanel);
  $("#tabpanel-controls").append(controlsPanel);
}
function dropControlsPanel() {
  remap.stopCapture();
  controlsPanel?.remove(); // the panel lets go of its listeners once detached
  controlsPanel = null;
}

function syncOptions() {
  const audio = prefs.audio;
  $('[data-option="fullscreen"]').checked = prefs.launcher.fullscreen;
  $('[data-option="music"]').checked = !audio.muted;
  $('[data-option="volume"]').value = Math.round(audio.music * 100);
  $("[data-volume-output]").textContent = Math.round(audio.music * 100) + " %";
  $('[data-option="effects"]').value = Math.round(audio.effects * 100);
  $("[data-effects-output]").textContent = Math.round(audio.effects * 100) + " %";
  $('[data-option="speed"]').value = String(prefs.speed);
  $("[data-guide-status]").textContent = prefs.guide === "replay"
    ? "Le guide s’ouvrira dans votre prochaine partie."
    : "Les bulles qui présentent le plateau, la main et la fin du tour.";
  const toggle = $("[data-sound]");
  toggle.setAttribute("aria-pressed", String(!audio.muted));
  toggle.title = audio.muted ? "Activer la musique" : "Couper la musique";
}
function setMuted(muted) {
  prefs.setAudio({ muted });
  syncOptions();
  if (muted) stopMusic(400); else startMusic();
}
$('[data-option="fullscreen"]').addEventListener("change", (e) => {
  prefs.setLauncher({ fullscreen: e.target.checked });
  // Applied at once (the tick is a user gesture).
  if (e.target.checked) enterFullscreen();
  else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
});
// The preference follows the window, in the menu and in the game (F11, holding Escape…):
// Canaan reopens the way it was left. Closing the window also leaves full screen; that
// last change is ignored.
let closing = false;
addEventListener("pagehide", () => { closing = true; });
addEventListener("beforeunload", () => { closing = true; });
let fullscreenWrite = 0;
document.addEventListener("fullscreenchange", () => {
  clearTimeout(fullscreenWrite);
  fullscreenWrite = setTimeout(() => {
    const on = Boolean(document.fullscreenElement);
    if (closing || prefs.launcher.fullscreen === on) return;
    prefs.setLauncher({ fullscreen: on });
    syncOptions();
  }, 400);
});
$('[data-option="music"]').addEventListener("change", (e) => setMuted(!e.target.checked));
$('[data-option="volume"]').addEventListener("input", (e) => {
  const level = Number(e.target.value) / 100;
  prefs.setAudio({ music: level });
  $("[data-volume-output]").textContent = e.target.value + " %";
  if (musicWanted) { clearInterval(fadeTimer); music.volume = level; }
});
$('[data-option="effects"]').addEventListener("input", (e) => {
  prefs.setAudio({ effects: Number(e.target.value) / 100 });
  $("[data-effects-output]").textContent = e.target.value + " %";
});
$('[data-option="effects"]').addEventListener("change", () => sound("science"));
$("[data-preview]").addEventListener("click", () => sound("science"));
$('[data-option="speed"]').addEventListener("change", (e) => prefs.setSpeed(Number(e.target.value)));
$("[data-guide]").addEventListener("click", () => { prefs.replayGuide(); syncOptions(); sound("unlock", 0.6); });
$("[data-sound]").addEventListener("click", () => setMuted(!prefs.audio.muted));

// ---------- Actions ----------
let leaving = false;
function activate(action) {
  if (leaving) return;
  if (action === "play") return play();
  if (action === "quit") return quit();
  showPanel(action);
}

function enterFullscreen() {
  const root = document.documentElement;
  if (!prefs.launcher.fullscreen || document.fullscreenElement || !root.requestFullscreen) return;
  // Must run inside the click/keypress. Escape stays available to the game:
  // holding Escape still leaves full screen, as the browser announces.
  root.requestFullscreen({ navigationUI: "hide" })
    .then(() => navigator.keyboard?.lock?.(["Escape"]))
    .catch(() => {});
}

// ---------- Scale of the game ----------
// The board is drawn for about 960 px of height. On a large screen at 100 % (3440 × 1440…)
// it would stay small, lost in the middle: the frame shows it enlarged instead, as the
// browser zoom would, and the game inside keeps one consistent size.
const GAME_HEIGHT = 960;
const GAME_MIN_WIDTH = 1280;
function gameScale() {
  return Math.max(1, Math.min(innerHeight / GAME_HEIGHT, innerWidth / GAME_MIN_WIDTH));
}
function fitFrame(frame) {
  const scale = gameScale();
  Object.assign(frame.style, scale > 1.02
    ? { width: innerWidth / scale + "px", height: innerHeight / scale + "px", transform: `scale(${scale})` }
    : { width: "", height: "", transform: "" });
}

function play() {
  leaving = true;
  enterFullscreen();
  if (!document.fullscreenElement && !prefs.launcher.fullscreen) {
    // Launcher windows open small; give the board the whole screen.
    try {
      if (outerWidth < screen.availWidth - 40) {
        moveTo(screen.availLeft ?? 0, screen.availTop ?? 0);
        resizeTo(screen.availWidth, screen.availHeight);
      }
    } catch { /* regular tabs ignore this */ }
  }
  sound("unlock", 0.9);
  stopMusic(900);
  document.body.classList.add("is-leaving");
  const frame = document.createElement("iframe");
  frame.className = "game-frame";
  frame.title = "Canaan — Le bronze et le sel";
  frame.allow = "autoplay; fullscreen; gamepad";
  fitFrame(frame);
  addEventListener("resize", () => fitFrame(frame));
  frame.addEventListener("load", () => {
    setTimeout(() => {
      document.body.classList.add("in-game");
      document.body.classList.remove("is-leaving");
      frame.classList.add("is-ready");
      frame.focus();
      frame.contentWindow?.focus();
      document.title = "Canaan — Le bronze et le sel";
    }, 650);
  }, { once: true });
  setTimeout(() => { frame.src = GAME_URL; document.body.append(frame); }, 450);
}

function quit() {
  leaving = true;
  closing = true;
  stopMusic(600);
  document.body.classList.add("is-leaving");
  setTimeout(() => {
    window.close();
    // Browsers refuse to close a tab they did not open by script.
    setTimeout(() => { $(".farewell").hidden = false; }, 250);
  }, 750);
}

// The game's title screen (src/ui/v2/TitleStage.js) offers "Quitter" through this hook.
window.canaanLauncher = Object.freeze({ quit });

// ---------- Keyboard and gamepad (same bindings as the game: Paramètres › Contrôles) ----------
const active = () => !document.body.classList.contains("in-game") && !leaving;
const DIRECTION_BUTTONS = { 12: "up", 13: "down", 14: "left", 15: "right" };

/** Focusable controls of the open panel, in reading order. */
function panelControls() {
  return [...openPanel.querySelectorAll("input, button, select")].filter((el) => !el.disabled && el.getClientRects().length);
}
function act(action, source) {
  if (openPanel) {
    const list = panelControls();
    const index = list.indexOf(document.activeElement);
    const el = list[index];
    const side = action === "left" ? -1 : action === "right" ? 1 : 0;
    if (action === "cancel") closePanel();
    else if (action === "prevZone" || action === "nextZone") { if (openPanel.id === "panel-options") stepTab(action === "nextZone" ? 1 : -1); }
    else if (action === "up" || action === "down") (list[index + (action === "down" ? 1 : -1)] ?? list[action === "down" ? 0 : list.length - 1])?.focus();
    else if (side && el?.getAttribute("role") === "tab") stepTab(side);
    else if (side && el?.type === "range" && source === "gamepad") {
      el.value = String(Number(el.value) + side * 5);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (side && el?.tagName === "SELECT" && source === "gamepad") {
      el.selectedIndex = Math.max(0, Math.min(el.options.length - 1, el.selectedIndex + side));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (side) {
      // Elsewhere, left and right move along the row (the controls table) or the list.
      (list[index + side] ?? el)?.focus();
    } else if (action === "confirm" && source === "gamepad") (el ?? list[0])?.click();
    return;
  }
  if (action === "down" || action === "right") select(current + 1);
  else if (action === "up" || action === "left") select(current - 1);
  else if (action === "confirm") activate(items[current].dataset.action);
  else if (action === "menu") activate("options");
}

addEventListener("keydown", (e) => {
  if (!active() || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === "Home" || e.key === "End") { e.preventDefault(); select(e.key === "Home" ? 0 : items.length - 1); return; }
  const action = actionForKey(controls.bindings, e.code)
    ?? { ArrowDown: "down", ArrowUp: "up", Escape: "cancel" }[e.code] ?? null;
  if (!action) return;
  controls.setMode("keyboard");
  // Native keys keep their meaning on the focused control (Space ticks a box, arrows move a slider).
  const native = e.target.closest?.("button, input, select");
  if (action === "confirm" && (e.code === "Enter" || e.code === "Space") && native) return;
  // Arrows keep their meaning on sliders and lists; on the tabs they change tab.
  if (openPanel && (action === "left" || action === "right") && (native?.matches("input, select") || !native)) return;
  if (action === "cancel" && !openPanel) return;
  e.preventDefault();
  act(action, "keyboard");
});
addEventListener("pointermove", (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) controls.setMode("mouse"); }, { passive: true });

const pad = new GamepadReader((button) => {
  controls.setMode("gamepad");
  const action = actionForButton(controls.bindings, button) ?? DIRECTION_BUTTONS[button];
  if (action) act(action, "gamepad");
}, { isActive: active, onConnect: (gamepad) => controls.setPad(gamepad) });
addEventListener("pagehide", () => pad.destroy());

/** Footer reminder, in the player's own keys or buttons. */
function renderKeys() {
  const keys = $(".keys");
  const text = controls.text("{move} choisir · {confirm} valider", controls.mode === "gamepad" ? "gamepad" : "keyboard");
  if (keys.dataset.text !== text) keys.dataset.text = keys.textContent = text;
}
controls.subscribe(renderKeys);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) { if (musicWanted) music.pause(); }
  else if (musicWanted) music.play().catch(() => {});
});

// ---------- Floating dust over the valley ----------
function dust() {
  const canvas = $(".stage-dust");
  const ctx = canvas.getContext("2d");
  let motes = [];
  let width = 0, height = 0, ratio = 1, frame = 0;
  const resize = () => {
    ratio = Math.min(2, devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.round(Math.min(90, (width * height) / 16000));
    motes = Array.from({ length: count }, () => spawn(true));
  };
  const spawn = (anywhere) => ({
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : height + 10,
    r: 0.6 + Math.random() * 1.9,
    vx: 0.05 + Math.random() * 0.22,
    vy: -(0.08 + Math.random() * 0.3),
    phase: Math.random() * Math.PI * 2,
    glow: 0.25 + Math.random() * 0.55,
  });
  const draw = (time) => {
    frame = requestAnimationFrame(draw);
    if (document.hidden || document.body.classList.contains("in-game")) return;
    ctx.clearRect(0, 0, width, height);
    for (const m of motes) {
      m.x += m.vx + Math.sin(time / 2400 + m.phase) * 0.12;
      m.y += m.vy;
      if (m.y < -10 || m.x > width + 10) Object.assign(m, spawn(false));
      const alpha = m.glow * (0.55 + 0.45 * Math.sin(time / 900 + m.phase));
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
      g.addColorStop(0, `rgba(255, 228, 170, ${alpha})`);
      g.addColorStop(1, "rgba(255, 228, 170, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  resize();
  addEventListener("resize", resize);
  if (!reducedMotion) frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}

// ---------- Start ----------
async function boot() {
  // Reopens in full screen when Canaan was left that way. The Windows launcher allows
  // it for Canaan's own window; a regular browser refuses without a click, silently.
  if (prefs.launcher.fullscreen) enterFullscreen();
  showTab(currentTab);
  forgeTitle();
  describeSaves();
  syncOptions();
  showVersion();
  dust();
  const art = new Image();
  art.src = ASSETS + "salines.png";
  await Promise.race([art.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
  await document.fonts?.ready;
  document.body.classList.remove("is-loading");
  select(0, { silent: true, focus: true });
  renderKeys();
  startMusic();
}
boot();
