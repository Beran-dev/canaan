// Reproducible original music and short material-inspired effects. No external samples.
import fs from "node:fs";
const rate = 22050,
  out = new URL("../public/assets/audio/", import.meta.url);
function wav(name, seconds, render) {
  const n = Math.round(seconds * rate),
    data = new Float64Array(n);
  render(data);
  let peak = 0;
  for (const x of data) peak = Math.max(peak, Math.abs(x));
  const gain = 0.78 / Math.max(0.01, peak),
    b = Buffer.alloc(44 + n * 2);
  b.write("RIFF");
  b.writeUInt32LE(b.length - 8, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++)
    b.writeInt16LE(
      Math.round(Math.max(-1, Math.min(1, data[i] * gain)) * 32767),
      44 + i * 2,
    );
  fs.writeFileSync(new URL(name + ".wav", out), b);
}
function pluck(a, at, f, d = 2, amp = 0.2, metal = false) {
  for (let j = 0; j < d * rate; j++) {
    const i = Math.round(at * rate) + j;
    if (i >= a.length) break;
    const t = j / rate,
      env = (1 - Math.exp(-t * 140)) * Math.exp((-t * (metal ? 3 : 4)) / d);
    a[i] +=
      amp *
      env *
      (Math.sin(2 * Math.PI * f * t) +
        0.3 *
          Math.sin(2 * Math.PI * f * (metal ? 2.76 : 2) * t) *
          Math.exp(-t * 3) +
        0.12 * Math.sin(2 * Math.PI * f * 4.1 * t) * Math.exp(-t * 8));
  }
}
let seed = 19;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}
function brush(a, at, d = 0.12, amp = 0.3) {
  let last = 0;
  for (let j = 0; j < d * rate; j++) {
    const i = Math.round(at * rate) + j;
    if (i >= a.length) break;
    const x = rand(),
      v = x - last;
    last = x;
    a[i] +=
      amp *
      v *
      Math.sin((Math.PI * j) / (d * rate)) *
      Math.exp((-j / rate) * 18);
  }
}
const patterns = {
  select: [392],
  cancel: [294],
  invalid: [147, 139],
  assign: [196, 294],
  draw: [294],
  discard: [196],
  shuffle: [196, 220, 247],
  damage: [82, 73],
  exhausted: [147, 98],
  war: [147, 220, 294],
  science: [440, 587, 880],
  work: [196, 247, 294],
  power: [294, 440],
  pressure: [110, 104],
  relief: [220, 294],
  recall: [247, 294],
  recover: [196, 294, 392],
  unlock: [294, 392, 587],
  secondary: [294, 370, 440],
  main: [196, 294, 392, 587],
  victory: [294, 370, 440, 587, 740],
  defeat: [220, 196, 147, 110],
  reward: [370, 440],
  level: [196, 294, 440],
  turn: [196, 247],
  reset: [392, 294],
};
for (const [name, notes] of Object.entries(patterns))
  wav(name, name === "victory" ? 2.2 : 1.1, (a) => {
    notes.forEach((f, i) =>
      pluck(
        a,
        i * 0.095,
        f,
        0.8,
        name === "select" ? 0.11 : 0.22,
        ["science", "unlock", "reward", "victory"].includes(name),
      ),
    );
    if (
      ["assign", "draw", "discard", "shuffle", "damage", "work"].includes(name)
    )
      for (let i = 0; i < (name === "shuffle" ? 4 : 1); i++)
        brush(a, i * 0.085, 0.12, name === "damage" ? 0.14 : 0.08);
  });
// Music has its own reproducible arrangement and approved menu source.
await import("./generate-music.mjs");
console.log("Effets et deux musiques créés.");
