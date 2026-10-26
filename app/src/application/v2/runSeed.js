export function newRunSeed(source = globalThis.crypto) {
  if (source?.getRandomValues)
    return source.getRandomValues(new Uint32Array(1))[0];
  return (Date.now() ^ Math.floor(Math.random() * 0x100000000)) >>> 0;
}
export function resolveRunSeed(text, generate = newRunSeed) {
  const value = String(text ?? "").trim();
  if (!value) return generate();
  if (
    !/^\d+$/.test(value) ||
    !Number.isSafeInteger(Number(value)) ||
    Number(value) > 0xffffffff
  )
    throw Error("La graine doit être un entier entre 0 et 4294967295.");
  return Number(value);
}
