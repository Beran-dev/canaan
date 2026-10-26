/** Native dialog supplies modal focus containment and makes the board inert. */
export class Dialog {
  constructor() {
    this.element = document.createElement("dialog");
    this.element.className = "game-dialog";
    document.body.append(this.element);
    this.key = null;
    this.required = false;
    this.element.addEventListener("cancel", (e) => {
      if (this.required) e.preventDefault();
      else this.key = null;
    });
  }
  open(key, content, { required = false } = {}) {
    if (this.key === key && this.element.open) return;
    this.element.replaceChildren(content);
    this.key = key;
    this.required = required;
    if (!this.element.open) this.element.showModal();
    this.element.querySelector("button,input")?.focus();
  }
  close() {
    this.element.close();
    this.key = null;
  }
  destroy() {
    this.element.remove();
  }
}
