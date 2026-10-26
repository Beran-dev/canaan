import { RegionSession } from "./RegionSession.js";
import { createRegionEngine } from "./createRegionEngine.js";
import { difficultyCamp } from "../../content/v2/difficulties.js";
/** Engine selection is part of the saved run options, and restore remains atomic. */
export class JourneySession {
  #inner;
  #options;
  constructor(options = {}) {
    this.restart(options);
  }
  get engine() {
    return this.#inner.engine;
  }
  get options() {
    return structuredClone(this.#options);
  }
  restart(options = {}) {
    const difficulty = options.difficulty ?? "normal";
    const canonical = {
      seed: options.seed ?? 1,
      banner: options.banner ?? "builders",
      config: options.config ?? {},
      difficulty,
    };
    const inner = new RegionSession(
      canonical,
      createRegionEngine({ journey: true, camp: difficultyCamp(difficulty) }),
    );
    this.#inner = inner;
    this.#options = structuredClone(canonical);
    return this.getState();
  }
  getState() {
    return this.#inner.getState();
  }
  send(command) {
    return this.#inner.send(command);
  }
  exportSave() {
    const save = this.#inner.exportSave();
    save.options.difficulty = this.#options.difficulty;
    return save;
  }
  restore(save) {
    const candidate = new JourneySession(save?.options ?? {});
    candidate.#inner.restore(save);
    this.#inner = candidate.#inner;
    this.#options = candidate.#options;
    return this.getState();
  }
}
