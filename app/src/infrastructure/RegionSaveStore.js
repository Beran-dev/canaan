const KEY = "canaan.v2.region-save";
const MAX_BYTES = 2_000_000;
/** Browser storage failures must never interrupt an expedition. */
export class RegionSaveStore {
  constructor(storage = () => globalThis.localStorage, key = KEY) {
    this.storage = storage;
    this.key = key;
  }
  read() {
    try {
      const text = this.storage().getItem(this.key);
      if (text === null) return { save: null, error: null };
      if (text.length > MAX_BYTES) throw Error();
      return { save: JSON.parse(text), error: null };
    } catch {
      return {
        save: null,
        error:
          "La sauvegarde locale est inaccessible ou illisible. Elle a été conservée.",
      };
    }
  }
  write(save) {
    try {
      const text = JSON.stringify(save);
      if (text.length > MAX_BYTES || save.commands.length > 4096) throw Error();
      const previous = this.storage().getItem(this.key);
      if (previous) {
        let old;
        try { old = JSON.parse(previous) ?? { rulesetId: "illisible" }; } catch { old = { rulesetId: "illisible" }; }
        if (old.rulesetId !== save.rulesetId) {
          const base = `${this.key}.archive.${String(old.rulesetId ?? "inconnue").replace(/[^a-zA-Z0-9._-]/g, "_")}`;
          let archive = base, index = 1;
          while (this.storage().getItem(archive) !== null && this.storage().getItem(archive) !== previous) archive = base + "." + index++;
          this.storage().setItem(archive, previous);
        }
      }
      this.storage().setItem(this.key, text);
      return true;
    } catch {
      return false;
    }
  }
}
