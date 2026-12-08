// Guided first turn on the board: a bubble beside the element it talks about, the rest
// of the table dimmed around a bronze frame. It watches the page (like the player does)
// and never blocks the board: every gesture keeps working, the dimmed parts included,
// and "Passer le guide" ends it for good.
import { html, escapeHtml as esc } from "../dom.js";
import { icon } from "../icons.js";
import { controls } from "../input/controls.js";
import { TUTORIAL_KEY, TUTORIAL_STEPS, stepText, advance, nextIndex, backIndex, indexOf, shouldStart } from "./steps.js";

const GAP = 14;
const MARGIN = 10;
const FRAME = 6; // room between the frame and what it surrounds
const DOMAINS = { Guerre: "guerre", Science: "science", Travail: "travail" };

function load() {
  try { return JSON.parse(localStorage.getItem(TUTORIAL_KEY) ?? "null"); } catch { return null; }
}
function store(status) {
  try { localStorage.setItem(TUTORIAL_KEY, JSON.stringify({ version: 1, status })); } catch { /* private mode */ }
}
/** The step's text, with each domain's symbol before its name. */
function withSymbols(text) {
  return esc(text).replace(/\b(Guerre|Science|Travail)\b/g, (name) =>
    `<span class="tutorial-domain ${DOMAINS[name]}">${icon(DOMAINS[name])}${name}</span>`);
}

export class Tutorial {
  /** @param {import("../v2/V2App.js").V2App} app read only: root, screen, busy, display, session, selected */
  constructor(app) {
    this.app = app;
    this.index = -1;
    this.start = null;
    this.target = null;
    this.history = [];
    this.bubble = html(
      '<aside class="tutorial-bubble" aria-live="polite" hidden>' +
        '<p class="tutorial-count"></p><h2 class="tutorial-title"></h2><p class="tutorial-text"></p>' +
        '<div class="tutorial-actions"><button type="button" class="tutorial-skip">Passer le guide</button>' +
        '<span class="tutorial-moves"><button type="button" class="secondary-button tutorial-back">Précédent</button>' +
        '<button type="button" class="primary-button tutorial-next">Suivant</button></span></div>' +
      "</aside>",
    );
    this.spot = html('<div class="tutorial-spot" aria-hidden="true" hidden></div>');
    this.bubble.querySelector(".tutorial-skip").onclick = () => this.stop("skipped");
    this.bubble.querySelector(".tutorial-back").onclick = () => this.back();
    this.bubble.querySelector(".tutorial-next").onclick = () => this.next();
    document.body.append(this.spot, this.bubble);

    this.frame = 0;
    this.schedule = () => { if (!this.frame) this.frame = requestAnimationFrame(() => { this.frame = 0; this.sync(); }); };
    this.observer = new MutationObserver(this.schedule);
    this.observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "class"] });
    addEventListener("resize", this.schedule);
    addEventListener("scroll", this.schedule, true);
    this.unsubscribe = controls.subscribe(() => { if (this.index >= 0) this.paint(); });
  }

  get active() { return this.index >= 0; }

  /** What the board shows now (the presented state, not the one ahead of the animations). */
  snapshot() {
    const state = this.app.display ?? this.app.session.getState();
    const selected = state.zones?.hand?.find((c) => c.id === this.app.selected);
    return {
      selected: selected ? (selected.type === "power" ? "power" : "member") : null,
      attached: (state.objectives ?? []).reduce((sum, o) => sum + o.attached.length, 0),
      turn: state.turn,
      hasPower: Boolean(state.zones?.hand?.some((c) => c.type === "power")),
      hasHero: Boolean(state.campaign?.heroes?.id),
    };
  }

  onBoard() {
    const state = this.app.display ?? this.app.session.getState();
    return this.app.screen === "game" && Boolean(this.app.root.querySelector(".board")) && state.phase === "playing";
  }

  sync() {
    const state = this.app.display ?? this.app.session.getState();
    if (!this.active) {
      if (this.onBoard() && !this.app.busy && !document.querySelector("dialog[open]") && shouldStart(load(), state)) this.begin();
      else return;
    }
    if (!this.onBoard() && this.app.screen !== "game") { this.hide(); return; }
    if (this.onBoard() && !this.app.busy) {
      const now = this.snapshot();
      const next = advance(this.index, now, this.start);
      if (next !== this.index) { this.show(next); return; }
    }
    this.place();
  }

  begin() {
    store("started");
    this.history = [];
    this.show(0);
  }
  /** Replay asked from the settings: starts now if a board is in play, else on the next one. */
  replay() {
    this.stop(null);
    store("replay");
    this.schedule();
  }
  /** @param {{ remember?: boolean }} options remember: the step left can be come back to */
  show(index, { remember = true } = {}) {
    if (remember && this.index >= 0 && this.index !== index) {
      // Moving back by itself (a choice undone) is not a new step to return to.
      if (this.history.at(-1) === index) this.history.pop();
      else this.history.push(this.index);
    }
    this.index = index;
    this.start = this.snapshot();
    // Keys and gamepad: the cursor goes to "Suivant" once the bubble is on screen.
    this.wantFocus = !TUTORIAL_STEPS[index].waits;
    this.paint();
    this.place();
  }
  next() {
    const step = TUTORIAL_STEPS[this.index];
    if (step?.id === "done") { this.stop("done"); return; }
    const following = nextIndex(this.index, this.snapshot());
    if (following >= TUTORIAL_STEPS.length) { this.stop("done"); return; }
    this.show(following);
    if (TUTORIAL_STEPS[following].waits === "select" || TUTORIAL_STEPS[following].waits === "endTurn") this.focusAnchor();
  }
  back() {
    const previous = backIndex(this.history, this.snapshot());
    if (previous < 0) return;
    this.show(previous, { remember: false });
    this.wantFocus = true;
    this.place();
  }
  stop(status) {
    if (status) store(status);
    this.index = -1;
    this.history = [];
    this.hide();
  }

  paint() {
    const step = TUTORIAL_STEPS[this.index];
    if (!step) return;
    const total = TUTORIAL_STEPS.length - 1;
    this.bubble.querySelector(".tutorial-count").textContent = step.id === "done" ? "Guide du premier tour" : `Guide · ${Math.min(this.index + 1, total)}/${total}`;
    this.bubble.querySelector(".tutorial-title").textContent = step.title;
    this.bubble.classList.toggle("is-warning", Boolean(step.warning));
    this.bubble.querySelector(".tutorial-text").innerHTML = withSymbols(stepText(step.id, controls.bindings, controls.context()));
    const next = this.bubble.querySelector(".tutorial-next");
    next.textContent = step.id === "done" ? "Terminer" : "Suivant";
    next.title = step.waits ? "Passer à la suite sans jouer ce geste" : "";
    this.bubble.querySelector(".tutorial-back").hidden = this.history.length === 0;
    this.bubble.querySelector(".tutorial-skip").hidden = step.id === "done";
    this.bubble.dataset.step = step.id;
  }

  /** Keyboard and gamepad: puts the cursor back on a member of the hand. */
  focusAnchor() {
    if (controls.mode === "mouse") return;
    requestAnimationFrame(() => {
      // Never onto "Fin du tour": a press too many would end the turn.
      const el = (this.app.root.querySelector(".hand-slot .hand-card:not(.power-card)") ?? this.app.root.querySelector(".hand-slot .hand-card"));
      el?.focus({ preventScroll: true });
    });
  }

  anchor() {
    const step = TUTORIAL_STEPS[this.index];
    if (step.id === "final") {
      // The objective that just received a member, else the board.
      return [...this.app.root.querySelectorAll(".objective")].find((o) => o.querySelector(".attached-members > *")) ?? this.app.root.querySelector(".board-slot");
    }
    return this.app.root.querySelector(step.anchor) ?? this.app.root.querySelector(".board-slot");
  }

  hide() {
    this.bubble.hidden = true;
    this.spot.hidden = true;
    this.mark(null);
  }
  mark(el) {
    if (this.target === el) return;
    this.target?.classList.remove("tutorial-target");
    this.target = el;
    el?.classList.add("tutorial-target");
  }

  /** Beside its element: above, below, then left or right; inside a large area otherwise. */
  place() {
    if (!this.active) return;
    const blocked = this.app.busy || document.querySelector("dialog[open]") || !this.onBoard();
    if (blocked) { this.hide(); return; }
    const anchor = this.anchor();
    if (!anchor) { this.hide(); return; }
    this.mark(anchor);
    const bubble = this.bubble;
    bubble.hidden = false;
    if (this.wantFocus) {
      this.wantFocus = false;
      if (controls.mode !== "mouse")
        requestAnimationFrame(() => this.bubble.querySelector(".tutorial-next:not([hidden])")?.focus({ preventScroll: true }));
    }
    const a = anchor.getBoundingClientRect();
    const vw = innerWidth, vh = innerHeight;
    // The frame: what the guide talks about stays lit, the rest is dimmed.
    const left = Math.max(2, a.left - FRAME), top = Math.max(2, a.top - FRAME);
    const right = Math.min(vw - 2, a.right + FRAME), bottom = Math.min(vh - 2, a.bottom + FRAME);
    Object.assign(this.spot.style, { left: left + "px", top: top + "px", width: Math.max(0, right - left) + "px", height: Math.max(0, bottom - top) + "px" });
    this.spot.hidden = false;

    const b = bubble.getBoundingClientRect();
    const clampX = (x) => Math.max(MARGIN, Math.min(vw - b.width - MARGIN, x));
    const clampY = (y) => Math.max(MARGIN, Math.min(vh - b.height - MARGIN, y));
    const centerX = clampX(a.left + (a.width - b.width) / 2);
    const centerY = clampY(a.top + (a.height - b.height) / 2);
    const options = [
      { left: centerX, top: a.top - b.height - GAP - FRAME, fits: a.top - b.height - GAP - FRAME >= MARGIN },
      { left: centerX, top: a.bottom + GAP + FRAME, fits: a.bottom + GAP + FRAME + b.height <= vh - MARGIN },
      { left: a.left - b.width - GAP - FRAME, top: centerY, fits: a.left - b.width - GAP - FRAME >= MARGIN },
      { left: a.right + GAP + FRAME, top: centerY, fits: a.right + GAP + FRAME + b.width <= vw - MARGIN },
    ];
    const large = a.width > vw * 0.5 && a.height > vh * 0.35;
    const spot = (!large && options.find((o) => o.fits)) ||
      { left: centerX, top: clampY(a.bottom - b.height - GAP) }; // inside, at the bottom of the area
    bubble.style.left = Math.round(spot.left) + "px";
    bubble.style.top = Math.round(spot.top) + "px";
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    removeEventListener("resize", this.schedule);
    removeEventListener("scroll", this.schedule, true);
    this.unsubscribe();
    this.mark(null);
    this.spot.remove();
    this.bubble.remove();
  }
}
