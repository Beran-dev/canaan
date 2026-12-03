// Shared controls state for the page: bindings, the input in use (mouse, keyboard,
// gamepad), the keyboard layout and the connected gamepad family. UI pieces read
// labels from here and subscribe to redraw their help texts.
import { loadBindings, saveBindings, defaultBindings, assignBinding } from "./bindings.js";
import { actionLabel, controlText, padFamily } from "./labels.js";

const listeners = new Set();
const state = {
  bindings: loadBindings(),
  mode: "mouse",
  layout: null,
  family: "playstation",
  padName: "",
};

function emit(reason) {
  for (const listener of listeners) {
    try { listener(reason, state); } catch (error) { console.error(error); }
  }
}

// The layout map turns KeyQ into "A" on an AZERTY keyboard. Chromium only.
const browser = typeof document !== "undefined";
try {
  if (browser) navigator.keyboard?.getLayoutMap?.().then((map) => { state.layout = map; emit("layout"); }).catch(() => {});
} catch { /* not available */ }

export const controls = {
  get bindings() { return state.bindings; },
  get mode() { return state.mode; },
  get family() { return state.family; },
  get padName() { return state.padName; },
  /** Context for labels.js functions. Mouse players read keyboard names. */
  context(mode = state.mode) {
    return { mode: mode === "gamepad" ? "gamepad" : mode === "mouse" ? "mouse" : "keyboard", layout: state.layout, family: state.family };
  },
  label(action, mode) {
    return actionLabel(state.bindings, action, { ...this.context(mode), mode: (mode ?? state.mode) === "gamepad" ? "gamepad" : "keyboard" });
  },
  text(template, mode) {
    const context = this.context(mode);
    return controlText(template, state.bindings, { ...context, mode: context.mode === "gamepad" ? "gamepad" : "keyboard" });
  },
  setMode(mode) {
    if (mode === state.mode) return;
    state.mode = mode;
    if (browser) document.documentElement.dataset.input = mode;
    emit("mode");
  },
  setPad(gamepad) {
    const name = gamepad?.id ?? "";
    if (name === state.padName) return;
    state.padName = name;
    state.family = padFamily(name);
    emit("pad");
  },
  assign(action, slot, value) {
    const result = assignBinding(state.bindings, action, slot, value);
    if (result.error) return result;
    state.bindings = result.bindings;
    saveBindings(state.bindings);
    emit("bindings");
    return result;
  },
  reset() {
    state.bindings = defaultBindings();
    saveBindings(state.bindings);
    emit("bindings");
  },
  /** Another window (the launcher or the game) saved new bindings. */
  reload() {
    state.bindings = loadBindings();
    emit("bindings");
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

if (browser) {
  document.documentElement.dataset.input = state.mode;
  addEventListener("storage", (event) => { if (event.key === "canaan.controls.v1") controls.reload(); });
}
