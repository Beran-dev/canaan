const NS = "http://www.w3.org/2000/svg";

// Clip the link at the edges of both objects, rather than covering portraits.
export function arrowGeometry(a, b) {
  if (!a?.width || !a.height || !b?.width || !b.height) return null;
  const x = a.left + a.width / 2, y = a.top + a.height / 2;
  const dx = b.left + b.width / 2 - x, dy = b.top + b.height / 2 - y;
  const length = Math.hypot(dx, dy);
  if (length < 24) return null;
  const edge = r => Math.min(Math.abs(dx) ? r.width / 2 / Math.abs(dx) : Infinity, Math.abs(dy) ? r.height / 2 / Math.abs(dy) : Infinity);
  // Adjacent members often have only a few pixels between their frames.
  const start = edge(a) + 1 / length, end = 1 - edge(b) - 1 / length;
  if (end <= start) return null;
  const sx = x + dx * start, sy = y + dy * start, ex = x + dx * end, ey = y + dy * end;
  const ux = dx / length, uy = dy / length, bend = Math.min(26, length * .08);
  const cx = (sx + ex) / 2 - uy * bend, cy = (sy + ey) / 2 + ux * bend;
  const angle = Math.atan2(ey - cy, ex - cx), h = 9;
  return `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey} M ${ex - h * Math.cos(angle - .5)} ${ey - h * Math.sin(angle - .5)} L ${ex} ${ey} L ${ex - h * Math.cos(angle + .5)} ${ey - h * Math.sin(angle + .5)}`;
}

/** Viewport overlay only; no input capture and no effect on board geometry. */
export function effectArrow(from, to, kind, ctx, cleanups) {
  if (!from || !to || ctx.isSkipping()) return;
  const rect = value => typeof value === "function" ? value() : value.getBoundingClientRect ? value.isConnected === false ? null : value.getBoundingClientRect() : value;
  const svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.classList.add("effect-arrow", `effect-arrow-${kind}`);
  Object.assign(svg.style, { position: "fixed", inset: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "90", overflow: "hidden" });
  for (const [key, value] of Object.entries({ fill: "none", stroke: ({ assign: "#e4c17d", damage: "#c85b48", invalid: "#c85b48", protect: "#9cbfc5", power: "#c5b0df" })[kind] ?? "#e4c17d", "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round" })) path.setAttribute(key, value);
  if (kind === "invalid") path.setAttribute("stroke-dasharray", "5 5");
  path.style.filter = "drop-shadow(0 1px 2px #17130f)";
  svg.append(path);
  const update = () => {
    const geometry = arrowGeometry(rect(from), rect(to));
    svg.style.display = geometry ? "" : "none";
    if (geometry) path.setAttribute("d", geometry);
  };
  update(); document.body.append(svg);
  window.addEventListener("resize", update);
  window.addEventListener("scroll", update, true);
  let animation;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) animation = svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 100 / ctx.getSpeed(), fill: "both" });
  cleanups.push(() => {
    animation?.cancel(); svg.remove();
    window.removeEventListener("resize", update);
    window.removeEventListener("scroll", update, true);
  });
}

// Use only recorded sources. Never invent an attacker for famine or self damage.
export function effectLink(event, state) {
  const objectives = state.objectives;
  if (event.type === "intercepted") return { fromCard: event.cardId, toCard: event.protectedId, kind: "protect" };
  if (event.type === "hero-entry-protected") return { fromCard: state.campaign?.heroes?.cardIds?.[0], toCard: event.cardId, kind: "protect" };
  if (!["damage", "main-pressure"].includes(event.type)) return null;
  let source;
  if (event.type === "main-pressure" || ["local", "entry"].includes(event.source)) source = event.objectiveId;
  else if (event.source === "main-wave") source = objectives.find(o => o.kind === "main")?.id;
  else source = objectives.find(o => o.title === event.source)?.id;
  return source ? { fromObjective: source, toCard: event.cardId, kind: "damage" } : null;
}
