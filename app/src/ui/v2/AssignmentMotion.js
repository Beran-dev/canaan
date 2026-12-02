import { captureTokenSource, placeToken } from "./TokenPlacement.js";

// Only consequence-free assignments bypass the sequential presentation.
export function canOverlapAssignment(command, result) {
  return command.type === "ASSIGN" && !result.error && result.state.phase === "playing" &&
    !result.state.decision && result.events.length === 1 && result.events[0].type === "assigned";
}

/** Independent visual flights. Never stores or commits a game snapshot. */
export class AssignmentMotion {
  constructor(root, getSpeed, { fly = placeToken, capture = captureTokenSource } = {}) {
    this.root = root;
    this.getSpeed = getSpeed;
    this.fly = fly;
    this.capture = capture;
    this.jobs = new Map();
  }
  source(cardId) {
    return this.capture(this.root.querySelector(`[data-card-id="${cardId}"]`));
  }
  token(cardId) {
    return this.root.querySelector(`[data-member-id="${cardId}"]`);
  }
  sync() {
    // V2 rebuilds the DOM on selection and assignment: hide the latest instance.
    for (const cardId of this.jobs.keys()) {
      const token = this.token(cardId);
      if (token) token.style.visibility = "hidden";
    }
  }
  start(cardId, source) {
    const token = this.token(cardId), target = token?.querySelector('.token-face') ?? token;
    if (!source || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cleanups = [], controller = new AbortController();
    let release = () => {};
    const job = {
      finish: () => {
        if (controller.signal.aborted) return;
        controller.abort();
        release();
        for (const cleanup of cleanups.splice(0)) cleanup();
        if (this.jobs.get(cardId) === job) {
          this.jobs.delete(cardId);
          const current = this.token(cardId);
          if (current) current.style.visibility = "";
        }
      },
    };
    this.jobs.get(cardId)?.finish();
    this.jobs.set(cardId, job);
    this.sync();
    const ctx = {
      signal: controller.signal,
      getSpeed: () => this.getSpeed(),
      isSkipping: () => controller.signal.aborted,
      wait: ms => new Promise(resolve => {
        const timer = setTimeout(resolve, ms / this.getSpeed());
        release = () => { clearTimeout(timer); resolve(); };
      }),
    };
    // Flight is cosmetic; cancellation reveals the already committed token.
    job.done = Promise.resolve().then(() => {
      if (!controller.signal.aborted) return this.fly(source, target, ctx, cleanups, { landingOnToken: true });
    }).catch(error => console.error("Animation d’affectation interrompue", error)).finally(job.finish);
    return job.done;
  }
  finish() {
    for (const job of [...this.jobs.values()]) job.finish();
  }
}
