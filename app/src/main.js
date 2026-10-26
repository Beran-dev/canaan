import { V2App } from "./ui/v2/V2App.js";
import { createGameStore } from "./application/store.js";
import { AudioManager } from "./infrastructure/audio/AudioManager.js";
import { App } from "./ui/App.js";
const app =
  new URLSearchParams(location.search).get("engine") === "v2"
    ? new V2App(document.getElementById("app"))
    : new App(
        document.getElementById("app"),
        createGameStore(),
        new AudioManager(),
      );
// The bundled desktop origin permits playback immediately; browsers still
// unlock audio through the existing user interactions.
if (location.protocol === "canaan:") app.audio.unlock();
window.addEventListener("pagehide", () => app.destroy(), { once: true });
