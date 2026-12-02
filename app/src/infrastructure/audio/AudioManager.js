import { ASSETS } from "../assets.js";
import { loadAudioPreferences, saveAudioPreferences } from "../preferences.js";
const bank = new URL("../../../public/assets/audio/", import.meta.url);
const scenes = new URL("../../../public/assets/scenes/", import.meta.url);
const sceneSounds = {
  departure: "departure",
  recruited: "welcome",
  famine: "famine",
  "ending-win": "ending-win",
  "ending-loss": "ending-loss",
};
const regionalAmbience = {
  "salt-region": "salt", highlands: "salt",
  marsh: "water", oasis: "water", "water-sanctuary": "water",
  pass: "stone", ruins: "stone", "quarry-captives": "stone", "pass-fortress": "stone",
  "tazir-refuge": "shelter", "oath-house": "shelter", "pursuer-camp": "shelter",
  canaan: "city", "canaan-siege": "city", "meren-archives": "city",
  "canaan-lands": "shelter", "canaan-liberation": "city",
};
const sounds = {
  ...sceneSounds,
  assign: "assign",
  draw: "draw",
  discard: "discard",
  shuffle: "shuffle",
  damage: "damage",
  exhausted: "exhausted",
  power: "power",
  pressure: "pressure",
  "pressure-change": "relief",
  recall: "recall",
  recover: "recover",
  unlock: "unlock",
  secondary: "secondary",
  main: "main",
  victory: "victory",
  defeat: "defeat",
  reward: "reward",
  level: "level",
  turn: "turn",
  "reset-bonuses": "reset",
};
export class AudioManager {
  constructor() {
    this.preferences = loadAudioPreferences();
    this.tracks = {
      menu: new Audio(ASSETS.menuMusic),
      game: new Audio(new URL("journey.wav", bank).href),
      camp: new Audio(new URL("camp.wav", scenes).href),
      sarel: new Audio(new URL("sarel.wav", scenes).href),
      wind: new Audio(new URL("wind.wav", scenes).href),
      water: new Audio(new URL("water.wav", scenes).href),
      ...Object.fromEntries(["salt", "stone", "shelter", "city"].map((name) =>
        [name, new Audio(new URL(name + ".wav", scenes).href)],
      )),
    };
    for (const t of Object.values(this.tracks)) {
      t.loop = true;
      t.preload = "none";
      t.volume = 0;
    }
    this.mode = "menu";
    this.ambience = null;
    this.unlocked = false;
    this.hidden = document.hidden;
    this.context = null;
    this.buffers = new Map();
    this.sources = new Set();
    this.fade = 0;
    this.destroyed = false;
  }
  initialize() {
    if (this.context) return;
    try {
      this.context = new AudioContext();
      this.masterGain = this.context.createGain();
      this.masterGain.connect(this.context.destination);
      this.applyEffects();
      for (const name of new Set([
        ...Object.values(sounds),
        "select",
        "cancel",
        "invalid",
        "war",
        "science",
        "work",
      ]))
        fetch(new URL(name + ".wav", Object.values(sceneSounds).includes(name) ? scenes : bank))
          .then((r) => {
            if (!r.ok) throw Error("Audio unavailable");
            return r.arrayBuffer();
          })
          .then((b) => this.context.decodeAudioData(b))
          .then((b) => {
            if (!this.destroyed) this.buffers.set(name, b);
          })
          .catch(() => {});
    } catch {
      /* Audio never blocks play. */
    }
  }
  applyEffects() {
    if (this.masterGain)
      this.masterGain.gain.setTargetAtTime(
        this.preferences.muted ? 0 : this.preferences.effects * 0.55,
        this.context.currentTime,
        0.02,
      );
  }
  syncMusic(immediate = false) {
    cancelAnimationFrame(this.fade);
    const active = this.unlocked && !this.hidden && !this.preferences.muted;
    const starts = {},
      targets = {};
    for (const [id, t] of Object.entries(this.tracks)) {
      starts[id] = t.volume;
      const ambient = id === this.ambience;
      targets[id] = !active ? 0 : ambient
        ? this.preferences.effects * 0.35
        : id === this.mode ? this.preferences.music : 0;
      if (targets[id] > 0) t.play().catch(() => {});
    }
    const start = performance.now();
    const step = (now) => {
      const p = immediate ? 1 : Math.max(0, Math.min(1, (now - start) / 650));
      for (const [id, t] of Object.entries(this.tracks)) {
        t.volume = starts[id] + (targets[id] - starts[id]) * p;
        if (p === 1 && targets[id] === 0) t.pause();
      }
      if (p < 1) this.fade = requestAnimationFrame(step);
    };
    step(start);
  }
  configure(change) {
    this.preferences = { ...this.preferences, ...change };
    this.applyEffects();
    saveAudioPreferences(this.preferences);
    this.syncMusic(this.preferences.muted);
  }
  unlock() {
    this.unlocked = true;
    this.initialize();
    if (this.context?.state === "suspended")
      void this.context.resume().catch(() => {});
    this.syncMusic();
  }
  setMenu(active) {
    this.mode = active ? "menu" : "game";
    this.ambience = null;
    this.syncMusic();
  }
  setScene(mode, regionId) {
    const ambience = mode === "camp" ? "wind" : mode === "sarel" ? "water" :
      mode === "game" ? regionalAmbience[regionId] ?? null : null;
    if (this.mode === mode && this.ambience === ambience) return;
    this.mode = mode;
    this.ambience = ambience;
    this.syncMusic();
  }
  setFinished() {
    this.setScene("end");
  }
  setHidden(hidden) {
    this.hidden = hidden;
    if (hidden) this.stopEffects();
    this.syncMusic(hidden);
  }
  play(name) {
    if (
      !this.unlocked ||
      this.hidden ||
      this.preferences.muted ||
      !this.preferences.effects
    )
      return;
    const buffer = this.buffers.get(name === "ready" ? "unlock" : name);
    if (!buffer || !this.context || this.sources.size >= 8) return;
    try {
      const source = this.context.createBufferSource(),
        gain = this.context.createGain();
      source.buffer = buffer;
      source.playbackRate.value = [
        "assign",
        "draw",
        "discard",
        "shuffle",
      ].includes(name)
        ? 0.97 + Math.random() * 0.06
        : 1;
      gain.gain.value = [
        "select",
        "cancel",
        "turn",
        "discard",
        "ready",
      ].includes(name)
        ? 0.3
        : 1;
      source.connect(gain);
      gain.connect(this.masterGain);
      this.sources.add(source);
      source.onended = () => {
        this.sources.delete(source);
        source.disconnect();
        gain.disconnect();
      };
      source.start();
    } catch {
      /* Optional feedback. */
    }
  }
  playEvents(events) {
    for (const e of events) {
      let name = sounds[e.type];
      if (e.type === "boost")
        name =
          { guerre: "war", science: "science", travail: "work" }[e.domain] ??
          "power";
      if (e.type === "pressure-change" && e.after > e.before) name = "pressure";
      if (name) this.play(name);
    }
  }
  stopEffects() {
    for (const source of this.sources) {
      try {
        source.stop();
      } catch {}
    }
    this.sources.clear();
  }
  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.fade);
    this.stopEffects();
    for (const t of Object.values(this.tracks)) t.pause();
    void this.context?.close();
  }
}
