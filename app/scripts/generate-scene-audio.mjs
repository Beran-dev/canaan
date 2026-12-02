import { writeFileSync } from "node:fs";

const rate = 22050;
const dir = new URL("../public/assets/scenes/", import.meta.url);
const tau = 2 * Math.PI;

function write(name, seconds, sample) {
  const frames = Math.round(seconds * rate);
  const wav = Buffer.alloc(44 + 4 * frames);
  wav.write("RIFF");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(rate, 24);
  wav.writeUInt32LE(rate * 4, 28);
  wav.writeUInt16LE(4, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(frames * 4, 40);
  for (let i = 0; i < frames; i++) {
    for (let ch = 0; ch < 2; ch++) {
      wav.writeInt16LE(Math.round(32767 * sample(i / rate, ch, i)), 44 + i * 4 + ch * 2);
    }
  }
  writeFileSync(new URL(name + ".wav", dir), wav);
}

function ambience(name, low, high, motion, color) {
  const duration = 18;
  const filter = Array.from({ length: 2 }, () => ({ low: 0, high: 0 }));
  const alpha = (hz) => 1 - Math.exp(-tau * hz / rate);
  const a = alpha(low), b = alpha(high);
  let seed = 0x9e3779b9;
  write(name, duration, (t, ch) => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const input = (seed >>> 0) / 2147483648 - 1;
    const f = filter[ch];
    f.low += a * (input - f.low);
    f.high += b * (input - f.high);
    const phase = tau * t / duration;
    const swell = .55 + .24 * Math.sin(motion * phase + ch * .6) + .12 * Math.sin(7 * phase);
    const trace = Math.max(0, Math.sin(5 * phase + .5)) ** 24;
    const edge = Math.min(1, t / .08, (duration - t) / .08);
    return edge * (swell * (f.high - f.low) * .095 +
      color * trace * Math.sin(tau * (low * 2) * t) * .006);
  });
}

function cue(name, duration, notes) {
  write(name, duration, (time, ch) => {
    let sum = 0;
    for (const [start, hz, strength, decay] of notes) {
      const t = time - start - ch * .002;
      if (t < 0) continue;
      const envelope = Math.min(1, t / .025) * Math.exp(-t / decay);
      sum += strength * envelope * (
        .78 * Math.sin(tau * hz * t) + .22 * Math.sin(tau * hz * 2.01 * t) * Math.exp(-t * 5)
      );
    }
    return sum * Math.min(1, (duration - time) / .12);
  });
}

ambience("salt", 42, 310, 3, 0);
ambience("stone", 64, 280, 2, 1);
ambience("shelter", 110, 620, 4, 0);
ambience("city", 53, 210, 5, .7);
cue("welcome", 1.35, [[0, 293.66, .21, .21], [.22, 440, .20, .28]]);
cue("famine", 1.3, [[0, 82.41, .24, .32]]);
cue("ending-win", 3, [[0, 293.66, .19, .38], [.33, 349.23, .15, .38], [.64, 440, .17, .42], [1, 293.66, .21, .61]]);
cue("ending-loss", 2.45, [[0, 220, .22, .38], [.58, 174.61, .15, .51]]);
