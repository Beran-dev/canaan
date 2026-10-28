import { rememberTokenRelease } from "./TokenPlacement.js";
/** Pointer-driven presentation only. The caller validates targets and dispatches commands. */
export function bindTokenDrag(card, { canStart, onStart, onEnd, targetAt }) {
  let suppressClick = false;
  card.draggable = false;
  card.addEventListener("dragstart", (event) => event.preventDefault());
  card.addEventListener("click", (event) => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    suppressClick = false;
  }, true);
  card.addEventListener("pointerdown", (down) => {
    suppressClick = false;
    if (!down.isPrimary || down.button !== 0 || !canStart()) return;
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let ghost, target, observer, done = false;
    let lastX = down.clientX;
    let transform = "";
    const rect = card.getBoundingClientRect();
    const offsetX = down.clientX - rect.left;
    const offsetY = down.clientY - rect.top;
    const clearTarget = () => {
      target?.element.classList.remove("is-over", "is-global-over");
      target = null;
    };
    const finish = (event, cancel = false) => {
      if (done || (event?.pointerId !== undefined && event.pointerId !== down.pointerId)) return;
      done = true;
      listeners.abort();
      observer?.disconnect();
      if (!ghost) return;
      suppressClick = true;
      const drop = !cancel && event ? targetAt(event.clientX, event.clientY) : null;
      clearTarget();
      document.body.classList.remove("is-token-dragging");
      onEnd();
      if (drop) {
        rememberTokenRelease(card, (ghost.querySelector('.token-face') ?? ghost).getBoundingClientRect());
        card.classList.remove("is-pointer-drag-source");
        ghost.remove();
        drop.commit();
      } else if (card.isConnected && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const home = card.getBoundingClientRect();
        ghost.animate([
          { transform },
          { transform: `translate3d(${home.left}px, ${home.top}px, 0) rotate(0deg) scale(1)` },
        ], { duration: 140, easing: "ease-out", fill: "forwards" }).finished
          .catch(() => {})
          .finally(() => { ghost.remove(); card.classList.remove("is-pointer-drag-source"); });
      } else {
        ghost.remove();
        card.classList.remove("is-pointer-drag-source");
      }
    };
    const move = (event) => {
      if (event.pointerId !== down.pointerId) return;
      if (!card.isConnected || card.closest("[inert]")) {
        finish(null, true);
        return;
      }
      if (!ghost) {
        const dx = event.clientX - down.clientX, dy = event.clientY - down.clientY;
        if (Math.hypot(dx, dy) < 8) return;
        // A horizontal touch swipe continues to scroll the hand.
        if (down.pointerType === "touch" && Math.abs(dx) > Math.abs(dy) * 1.2) {
          finish(null, true);
          return;
        }
        ghost = card.cloneNode(true);
        ghost.removeAttribute("id");
        ghost.removeAttribute("aria-describedby");
        ghost.removeAttribute("data-card-id");
        ghost.querySelectorAll("[id]").forEach((e) => e.removeAttribute("id"));
        ghost.querySelectorAll(".token-tooltip").forEach((e) => e.remove());
        ghost.classList.remove("is-selected");
        ghost.classList.add("token-drag-ghost");
        ghost.setAttribute("aria-hidden", "true");
        ghost.tabIndex = -1;
        ghost.style.width = rect.width + "px";
        ghost.style.height = rect.height + "px";
        document.body.append(ghost);
        card.classList.add("is-pointer-drag-source");
        document.body.classList.add("is-token-dragging");
        card.setPointerCapture(down.pointerId);
        onStart();
        observer = new MutationObserver(() => { if (!card.isConnected || card.closest("[inert]")) finish(null, true); });
        observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["inert"] });
      }
      event.preventDefault();
      const angle = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Math.max(-7, Math.min(7, -3 + (event.clientX - lastX) * 0.25));
      lastX = event.clientX;
      transform = `translate3d(${event.clientX - offsetX}px, ${event.clientY - offsetY - 6}px, 0) rotate(${angle}deg) scale(1.04)`;
      ghost.style.transform = transform;
      clearTarget();
      target = targetAt(event.clientX, event.clientY);
      target?.element.classList.add(target.global ? "is-global-over" : "is-over");
    };
    document.addEventListener("pointermove", move, { ...options, passive: false });
    document.addEventListener("pointerup", (event) => finish(event), options);
    document.addEventListener("pointercancel", (event) => finish(event, true), options);
    card.addEventListener("lostpointercapture", (event) => {
      // Touch initially captures a portrait/badge child; moving capture to the
      // card releases that child and must not cancel the gesture.
      if (event.target === card) finish(event, true);
    }, options);
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (ghost) { event.preventDefault(); event.stopImmediatePropagation(); }
      finish(null, true);
    }, { ...options, capture: true });
    window.addEventListener("blur", () => finish(null, true), options);
  });
}
