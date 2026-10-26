/** Presentation scheduler. Never recalculates rules or issues game commands. */
export class ResolutionDirector {
  constructor({ render, present }) {
    this.render = render;
    this.present = present;
    this.speed = 1;
    this.busy = false;
    this.generation = 0;
    this.releases = new Set();
  }
  setSpeed(value) {
    this.speed = [1, 2, 4].includes(value) ? value : 1;
  }
  finish() {
    this.skipping = true;
    for (const release of [...this.releases]) release();
  }
  cancel() {
    this.generation++;
    this.controller?.abort();
    for (const release of [...this.releases]) release();
    this.busy = false;
  }
  wait(ms, signal) {
    if (this.skipping || signal.aborted || ms <= 0) return Promise.resolve();
    return new Promise((resolve) => {
      let timer;
      const done = () => {
        clearTimeout(timer);
        this.releases.delete(done);
        signal.removeEventListener("abort", done);
        resolve();
      };
      this.releases.add(done);
      signal.addEventListener("abort", done, { once: true });
      timer = setTimeout(done, (ms * 2) / this.speed);
    });
  }
  async play(before, after, events) {
    this.cancel();
    const generation = this.generation;
    const controller = new AbortController();
    this.controller = controller;
    this.busy = true;
    this.skipping = false;
    let current = before;
    const valid = () =>
      generation === this.generation && !controller.signal.aborted;
    try {
      for (const event of events) {
        if (!valid()) return false;
        const next = event.snapshot ?? current;
        let committed = false;
        const commit = () => {
          if (valid() && !committed) {
            committed = true;
            this.render(next, event);
          }
        };
        await this.present({
          event,
          before: current,
          after: next,
          commit,
          signal: controller.signal,
          wait: (ms) => this.wait(ms, controller.signal),
          getSpeed: () => this.speed / 2,
          isSkipping: () => this.skipping,
        });
        if (!valid()) return false;
        commit();
        current = next;
      }
      if (!valid()) return false;
      this.render(after, null);
      return true;
    } finally {
      if (generation === this.generation) this.busy = false;
    }
  }
}
