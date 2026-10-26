// Original synthesized additions; preserve the approved menu arrangement.
import fs from "node:fs";
const root = new URL("../", import.meta.url);
const tau = Math.PI * 2;
function write(path, channels, rate) {
  const n = channels[0].length,
    count = channels.length;
  let sum = 0,
    peak = 0;
  for (const a of channels)
    for (const v of a) {
      sum += v * v;
      peak = Math.max(peak, Math.abs(v));
    }
  // Match the quiet original menu, rather than peak-normalizing every attack.
  const gain = Math.min(
    10 ** (-21 / 20) / Math.sqrt(sum / (n * count)),
    0.68 / peak,
  );
  const b = Buffer.alloc(44 + n * count * 2);
  b.write("RIFF");
  b.writeUInt32LE(b.length - 8, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(count, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * count * 2, 28);
  b.writeUInt16LE(count * 2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(b.length - 44, 40);
  for (let i = 0; i < n; i++)
    for (let c = 0; c < count; c++)
      b.writeInt16LE(
        Math.round(channels[c][i] * gain * 32767),
        44 + (i * count + c) * 2,
      );
  fs.writeFileSync(new URL(path, root), b);
  console.log(path, {
    seconds: n / rate,
    rmsDb: -21,
    peakDb: 20 * Math.log10(peak * gain),
  });
}
function tone(channels, rate, at, f, duration, amp, pan = 0, kind = "pad") {
  const n = channels[0].length;
  for (let j = 0; j < duration * rate; j++) {
    const t = j / rate,
      x = t / duration;
    const env =
      kind === "pulse"
        ? Math.sin(Math.PI * x) ** 2 * Math.exp(-x * 5)
        : Math.sin(Math.PI * x) ** 2;
    const vibrato = kind === "flute" ? 0.002 * Math.sin(tau * 4 * t) : 0;
    const wave =
      Math.sin(tau * f * t + vibrato) +
      0.12 * Math.sin(tau * f * 2 * t) +
      0.035 * Math.sin(tau * f * 3 * t);
    const i = (Math.round(at * rate) + j) % n;
    for (let c = 0; c < channels.length; c++)
      channels[c][i] += amp * env * wave * (c === 0 ? 1 - pan : 1 + pan);
  }
}
function echo(channels, rate) {
  for (const a of channels) {
    const dry = a.slice();
    for (const [seconds, gain] of [
      [0.31, 0.13],
      [0.67, 0.07],
    ]) {
      const delay = Math.round(seconds * rate);
      for (let i = 0; i < a.length; i++)
        a[(i + delay) % a.length] += dry[i] * gain;
    }
  }
}
// Read the approved PCM menu, including files with metadata chunks.
const original = fs.readFileSync(
  new URL("audio-source/menu-original.wav", root),
);
let offset = 12,
  rate,
  count,
  data;
while (offset + 8 <= original.length) {
  const id = original.toString("ascii", offset, offset + 4),
    size = original.readUInt32LE(offset + 4);
  if (id === "fmt ") {
    if (
      original.readUInt16LE(offset + 8) !== 1 ||
      original.readUInt16LE(offset + 22) !== 16
    )
      throw Error("PCM16 required");
    count = original.readUInt16LE(offset + 10);
    rate = original.readUInt32LE(offset + 12);
  }
  if (id === "data") data = original.subarray(offset + 8, offset + 8 + size);
  offset += 8 + size + (size % 2);
}
const menu = Array.from({ length: count }, (_, c) =>
  Float64Array.from(
    { length: data.length / (2 * count) },
    (_, i) => (original.readInt16LE((i * count + c) * 2) / 32768) * 0.9,
  ),
);
const melody = menu.map((a) => new Float64Array(a.length));
// D / A modal melody: a question, an answer, then a restrained variation.
const phrases = [
  [
    [2, 293.66, 2.2],
    [5, 329.63, 1.8],
    [8, 349.23, 2.8],
    [12, 329.63, 2.4],
  ],
  [
    [18, 293.66, 2.8],
    [22, 261.63, 2.2],
    [26, 293.66, 3.8],
  ],
  [
    [34, 293.66, 2.2],
    [37, 349.23, 2.2],
    [40, 392, 2.8],
    [44, 349.23, 2.8],
  ],
  [
    [50, 329.63, 2.8],
    [54, 261.63, 2.5],
    [58, 293.66, 4.5],
  ],
];
for (const phrase of phrases)
  for (const [at, f, d] of phrase)
    tone(melody, rate, at, f, d, 0.025, -0.08, "flute");
echo(melody, rate);
for (let c = 0; c < count; c++)
  for (let i = 0; i < menu[c].length; i++) menu[c][i] += melody[c][i];
// Soft centered bass follows the modal phrases, with long rounded envelopes.
const bassNotes = [
  73.416, 73.416, 65.406, 73.416, 87.307, 87.307, 65.406, 73.416,
];
for (let bar = 0; bar * 8 < menu[0].length / rate; bar++)
  tone(menu, rate, bar * 8, bassNotes[bar % bassNotes.length], 10, 0.016, 0);
write("public/assets/menu.wav", menu, rate);
if (process.argv.includes("--menu-only")) process.exit(0);
// Game: long overlapping harmony, sparse rounded pulse, no bright ticking.
const r = 22050,
  game = [new Float64Array(r * 96), new Float64Array(r * 96)];
const chords = [
  [146.83, 220, 293.66],
  [130.81, 196, 261.63],
  [174.61, 220, 349.23],
  [130.81, 196, 293.66],
];
for (let bar = 0; bar < 12; bar++) {
  const chord = chords[bar % 4],
    at = bar * 8;
  chord.forEach((f, k) =>
    tone(game, r, at + k * 0.22, f, 12, 0.025, k === 1 ? 0.2 : -0.15),
  );
  tone(game, r, at, chord[0] / 2, 10, 0.022, 0);
  if (bar % 2 === 0) tone(game, r, at + 1, 73.42, 0.8, 0.009, 0, "pulse");
  if (bar % 3 === 1) tone(game, r, at + 3, chord[2], 4.5, 0.012, 0.15, "flute");
}
echo(game, r);
write("public/assets/audio/journey.wav", game, r);
