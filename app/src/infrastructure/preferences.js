const KEY = "canaan.audio.v1";
export const DEFAULT_AUDIO = Object.freeze({
  muted: false,
  music: 0.35,
  effects: 0.3,
});
export function loadAudioPreferences(storage) {
  try {
    const p = JSON.parse((storage ?? globalThis.localStorage).getItem(KEY));
    return {
      muted: typeof p?.muted === "boolean" ? p.muted : false,
      music: Number.isFinite(p?.music)
        ? Math.max(0, Math.min(1, p.music))
        : 0.35,
      effects: Number.isFinite(p?.effects)
        ? Math.max(0, Math.min(1, p.effects))
        : 0.3,
    };
  } catch {
    return { ...DEFAULT_AUDIO };
  }
}
export function saveAudioPreferences(p, storage) {
  try {
    (storage ?? globalThis.localStorage).setItem(KEY, JSON.stringify(p));
  } catch {
    /* Private browsing must not prevent play. */
  }
}
