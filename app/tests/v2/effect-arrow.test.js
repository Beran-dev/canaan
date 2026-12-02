import test from "node:test";
import assert from "node:assert/strict";
import { arrowGeometry, effectArrow, effectLink } from "../../src/ui/v2/EffectArrow.js";
import { placeToken, rememberTokenRelease, captureTokenSource } from "../../src/ui/v2/TokenPlacement.js";

test("arrows end outside objects and omit invisible, coincident or overlapping endpoints", () => {
  const a = { left: 10, top: 10, width: 40, height: 40 }, b = { ...a, left: 210 };
  const d = arrowGeometry(a, b);
  assert.match(d, /^M 51 30 Q /);
  assert.match(d, / 209 30 M /);
  assert.ok(arrowGeometry(a, { ...a, left: 56 }));
  assert.equal(arrowGeometry(a, a), null);
  assert.equal(arrowGeometry(null, b), null);
  assert.equal(arrowGeometry({ ...a, width: 0 }, b), null);
  assert.equal(arrowGeometry({ ...a, width: 400 }, b), null);
  for (const dest of [{ ...b, left: -210 }, { ...b, top: 210 }, { ...b, left: 10, top: -210 }]) {
    const geometry = arrowGeometry(a, dest);
    assert.ok(geometry); assert.doesNotMatch(geometry, /NaN|Infinity/);
  }
});

test("links distinguish local, principal, antagonist, interception and Hador without inventing a source", () => {
  const s = { objectives: [{ id: "main", kind: "main" }, { id: "enemy", title: "Sévra" }], campaign: { heroes: { cardIds: ["m2"] } } };
  for (const [source, expected] of [["entry", "site"], ["local", "site"], ["main-wave", "main"], ["Sévra", "enemy"]]) {
    assert.deepEqual(effectLink({ type: "damage", source, objectiveId: "site", cardId: "m1" }, s), { fromObjective: expected, toCard: "m1", kind: "damage" });
  }
  assert.deepEqual(effectLink({ type: "intercepted", cardId: "m1", protectedId: "m3" }, s), { fromCard: "m1", toCard: "m3", kind: "protect" });
  assert.deepEqual(effectLink({ type: "hero-entry-protected", cardId: "m3" }, s), { fromCard: "m2", toCard: "m3", kind: "protect" });
  for (const type of ["damage", "famine", "burned", "supplies", "protected"]) {
    assert.equal(effectLink({ type, source: "famine", cardId: "m1" }, s), null);
  }
});

function environment(reduced = false) {
  const originals = { document: globalThis.document, window: globalThis.window, matchMedia: globalThis.matchMedia };
  const nodes = [], listeners = new Map();
  const node = () => ({
    style: {}, attributes: {}, children: [], isConnected: true,
    classList: { add() {} }, setAttribute(k, v) { this.attributes[k] = v; }, removeAttribute() {},
    append(...items) { this.children.push(...items); }, remove() { this.removed = true; },
    querySelector: () => null, querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 10, top: 10, width: 40, height: 40 }),
    animate() { this.animated = true; return { cancel() {} }; },
    cloneNode() { return node(); },
  });
  globalThis.document = { createElementNS: () => { const n = node(); nodes.push(n); return n; }, createElement: node, body: { append() {} } };
  globalThis.window = { addEventListener(type, fn) { listeners.set(fn, type); }, removeEventListener(type, fn) { listeners.delete(fn); } };
  globalThis.matchMedia = () => ({ matches: reduced });
  return { nodes, listeners, node, restore() { Object.assign(globalThis, originals); } };
}

test("overlay is non-interactive, tracks viewport changes, is static with reduced motion and cleans up", () => {
  const env = environment(true);
  try {
    const cleanups = [], ctx = { isSkipping: () => false, getSpeed: () => 1 };
    let left = 210;
    effectArrow({ left: 10, top: 10, width: 40, height: 40 }, () => ({ left, top: 10, width: 40, height: 40 }), "damage", ctx, cleanups);
    const [svg, path] = env.nodes;
    assert.equal(svg.style.pointerEvents, "none"); assert.equal(svg.attributes['aria-hidden'], "true");
    assert.equal(svg.animated, undefined);
    const first = path.attributes.d; left = 310;
    for (const fn of env.listeners.keys()) fn();
    assert.notEqual(path.attributes.d, first);
    cleanups.forEach(fn => fn());
    assert.equal(svg.removed, true); assert.equal(env.listeners.size, 0);
    const count = env.nodes.length;
    effectArrow({}, {}, "assign", { isSkipping: () => true }, []);
    assert.equal(env.nodes.length, count);
  } finally { env.restore(); }
});

test("click placements show a link, drag placements omit it even after source capture", async () => {
  const env = environment();
  try {
    for (const [dragged, captured] of [[false, false], [true, false], [false, true], [true, true]]) {
      let source = env.node();
      if (dragged) rememberTokenRelease(source, source.getBoundingClientRect());
      if (captured) source = captureTokenSource(source);
      const target = env.node(); target.getBoundingClientRect = () => ({ left: 210, top: 10, width: 40, height: 40 });
      const cleanups = [], count = env.nodes.length;
      await placeToken(source, target, { getSpeed: () => 1, isSkipping: () => false, wait: async () => {} }, cleanups, { landingOnToken: true });
      assert.equal(env.nodes.length - count, dragged ? 0 : 2);
      cleanups.forEach(fn => fn());
    }
    assert.equal(env.listeners.size, 0);
  } finally { env.restore(); }
});
