/** Native dialog supplies modal focus containment and makes the board inert. */
export class Dialog {
  constructor() {
    this.element = document.createElement("dialog");
    this.element.className = "game-dialog";
    document.body.append(this.element);
    this.key = null;
    this.required = false;
    this.closing = null;
    this.element.addEventListener("cancel", (e) => {
      if (this.required) e.preventDefault();
      else if (this.element.querySelector(".campaign-briefing")) {
        e.preventDefault();
        this.close();
      }
      else this.key = null;
    });
  }
  open(key, content, { required = false } = {}) {
    this.cancelClosing();
    if (this.key === key && this.element.open) return;
    this.element.replaceChildren(content);
    this.key = key;
    this.required = required;
    if (!this.element.open) this.element.showModal();
    this.element.querySelector("button,input")?.focus();
  }
  close() {
    if (this.closing) return;
    if (this.element.open && this.element.querySelector(".campaign-briefing") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const animation = this.element.animate([
        { clipPath: getComputedStyle(this.element).clipPath, opacity: 1 },
        { clipPath: "inset(-40px 49%)", opacity: .2 },
      ], { duration: 340, easing: "cubic-bezier(.55,0,.8,.4)", fill: "forwards" });
      this.closing = animation;
      animation.finished.then(() => {
        if (this.closing !== animation) return;
        this.element.close();
        this.key = null;
        this.cancelClosing();
      }, () => {});
      return;
    }
    this.element.close();
    this.key = null;
  }
  cancelClosing() {
    this.closing?.cancel();
    this.closing = null;
  }
  destroy() {
    this.cancelClosing();
    this.element.remove();
  }
}
