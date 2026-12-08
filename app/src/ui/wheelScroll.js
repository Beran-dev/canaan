// A strip that only scrolls sideways (the hand, the hero portraits on a narrow screen, a map
// wider than the screen) also follows the mouse wheel, which only turns up and down.
const sideways = (el) => {
  for (let node = el; node && node !== document.body; node = node.parentElement) {
    if (node.scrollWidth <= node.clientWidth + 1) continue;
    const style = getComputedStyle(node);
    if (!/(auto|scroll)/.test(style.overflowX)) continue;
    if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) return null;
    return node;
  }
  return null;
};

export function installWheelScroll(root = document) {
  const onWheel = (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || !(e.target instanceof Element)) return;
    const strip = sideways(e.target);
    if (!strip) return;
    const max = strip.scrollWidth - strip.clientWidth;
    if ((e.deltaY < 0 && strip.scrollLeft <= 0) || (e.deltaY > 0 && strip.scrollLeft >= max - 1)) return;
    e.preventDefault();
    strip.scrollBy({ left: e.deltaY * (e.deltaMode === 1 ? 32 : 1) });
  };
  root.addEventListener("wheel", onWheel, { passive: false });
  return () => root.removeEventListener("wheel", onWheel);
}
