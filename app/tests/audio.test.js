import test from "node:test";
import assert from "node:assert/strict";
import { AudioManager } from "../src/infrastructure/audio/AudioManager.js";
import fs from "node:fs";
test("music transitions preserve playheads, mute and hidden stop both tracks", () => {
  const saved = {
    Audio: globalThis.Audio,
    document: globalThis.document,
    requestAnimationFrame: globalThis.requestAnimationFrame,
    cancelAnimationFrame: globalThis.cancelAnimationFrame,
  };
  let frame;
  globalThis.Audio = class {
    constructor() {
      this.volume = 0;
      this.currentTime = 12;
      this.paused = true;
    }
    play() {
      this.paused = false;
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
    }
  };
  globalThis.document = { hidden: false };
  globalThis.requestAnimationFrame = (fn) => {
    frame = fn;
    return 1;
  };
  globalThis.cancelAnimationFrame = () => {};
  try {
    const a = new AudioManager();
    a.unlocked = true;
    a.setMenu(true);
    frame(performance.now() + 1000);
    assert.equal(a.tracks.menu.paused, false);
    a.setMenu(false);
    frame(performance.now() + 1000);
    assert.equal(a.tracks.menu.paused, true);
    assert.equal(a.tracks.menu.currentTime, 12);
    assert.equal(a.tracks.game.paused, false);
    a.setHidden(true);
    assert.equal(a.tracks.game.paused, true);
    a.setHidden(false);
    frame(performance.now() + 1000);
    assert.equal(a.tracks.game.paused, false);
    a.setScene("camp");
    frame(performance.now() + 1000);
    assert.equal(a.tracks.game.paused, true);
    assert.equal(a.tracks.camp.volume, a.preferences.music);
    assert.equal(a.tracks.wind.volume, a.preferences.effects * 0.35);
    a.configure({ effects: 0 });
    frame(performance.now() + 1000);
    assert.equal(a.tracks.wind.paused, true);
    assert.equal(a.tracks.camp.paused, false);
    a.configure({ effects: 0.3 });
    a.setScene("sarel");
    frame(performance.now() + 1000);
    assert.equal(a.tracks.camp.paused, true);
    assert.equal(a.tracks.sarel.paused, false);
    assert.equal(a.tracks.water.paused, false);
    a.setScene("game", "quarry-captives");
    frame(performance.now() + 1000);
    assert.equal(a.tracks.water.paused, true);
    assert.equal(a.tracks.stone.paused, false);
    a.setScene("game", "canaan-liberation");
    frame(performance.now() + 1000);
    assert.equal(a.tracks.stone.paused, true);
    assert.equal(a.tracks.city.paused, false);
    assert.equal(a.tracks.game.paused, false);
    a.setHidden(true);
    assert.equal(a.tracks.game.paused, true);
    assert.equal(a.tracks.city.paused, true);
    a.setHidden(false);
    a.configure({ muted: true });
    assert(Object.values(a.tracks).every((track) => track.paused));
    a.destroy();
  } finally {
    Object.assign(globalThis, saved);
  }
});
test("new scene samples are non-silent PCM with headroom", () => {
  const dir = new URL("../public/assets/scenes/", import.meta.url);
  for (const name of fs.readdirSync(dir)) {
    const b = fs.readFileSync(new URL(name, dir));
    assert.equal(b.toString("ascii", 0, 4), "RIFF");
    assert.equal(b.readUInt32LE(40), b.length - 44);
    let peak = 0;
    for (let i = 44; i < b.length; i += 2)
      peak = Math.max(peak, Math.abs(b.readInt16LE(i)));
    assert(peak > 0 && peak < 32767, name);
  }
});
test("every authored sample is valid PCM, finite, audible and has headroom", () => {
  const dir = new URL("../public/assets/audio/", import.meta.url);
  for (const name of [...fs.readdirSync(dir), "../menu.wav"]) {
    const b = fs.readFileSync(new URL(name, dir));
    assert.equal(b.toString("ascii", 0, 4), "RIFF");
    assert.equal(b.readUInt32LE(40), b.length - 44);
    let peak = 0,
      sum = 0;
    for (let i = 44; i < b.length; i += 2) {
      const v = b.readInt16LE(i) / 32768;
      peak = Math.max(peak, Math.abs(v));
      sum += v * v;
    }
    assert(peak > 0.1 && peak < 0.9, name);
    assert(sum > 0, name);
  }
});
test("French reinforcement domains select distinct material sounds", () => {
  const played = [];
  const stub = { play: (n) => played.push(n) };
  for (const domain of ["guerre", "science", "travail"])
    AudioManager.prototype.playEvents.call(stub, [{ type: "boost", domain }]);
  assert.deepEqual(played, ["war", "science", "work"]);
});

