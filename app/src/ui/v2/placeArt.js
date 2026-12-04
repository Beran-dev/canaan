/**
 * Places (secondary parchments): the illustration starts just under the seals, whatever
 * the card holds (one or two rows of seals, a title on two lines). Without this the
 * picture either leaves a blank band or covers the seals.
 * The CSS reads --art-top (px from the top of the card); without it, it keeps a fixed height.
 */
let observer = null;
const GAP = 6;

export function fitPlaceArt(grid) {
  if (!grid || typeof ResizeObserver === "undefined") return;
  observer?.disconnect();
  const fit = () => {
    if (!grid.isConnected) return;
    for (const card of grid.querySelectorAll(":scope > .secondary-objective")) {
      const effects = card.querySelector(".objective-effects");
      if (!effects) continue;
      const top = effects.getBoundingClientRect().bottom - card.getBoundingClientRect().top + GAP;
      card.style.setProperty("--art-top", Math.round(top) + "px");
    }
  };
  observer = new ResizeObserver(() => requestAnimationFrame(fit));
  observer.observe(grid);
  for (const card of grid.children) observer.observe(card);
  requestAnimationFrame(fit);
}
