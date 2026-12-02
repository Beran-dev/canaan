import { effectArrow } from "./EffectArrow.js";
// Transient presentation coordinates only; never part of a save or command.
const releases = new WeakMap();
const capturedOrigins = new WeakMap();
export function rememberTokenRelease(card, rect) { releases.set(card, rect); }
export function captureTokenSource(card) {
  if (!card) return null;
  const copy = card.cloneNode(true);
  const rect = releases.get(card) ?? (card.querySelector('.token-face') ?? card).getBoundingClientRect();
  // Keep the original release for the sequential fallback (entry damage/choice).
  releases.set(copy, rect);
  capturedOrigins.set(copy, { dragged: releases.has(card) });
  return copy;
}

export async function placeToken(source, target, ctx, cleanups, { landingOnToken = false } = {}) {
  const dragged = capturedOrigins.get(source)?.dragged ?? releases.has(source);
  const release = releases.get(source);
  releases.delete(source);
  if (!source || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const face = source.querySelector('.token-face') ?? source;
  const a = release ?? face.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!dragged) effectArrow(a, target, "assign", ctx, cleanups);
  const size = landingOnToken ? b.width : Math.min(96, b.width * .55);
  const x = b.left + b.width / 2 - a.left - a.width / 2;
  const y = (landingOnToken ? b.top + b.height / 2 : b.bottom - 48) - a.top - a.height / 2;
  const scale = size / a.width;
  // Keep the styling ancestor: the coin frame, portrait clipping and counters
  // all depend on `.bronze-token .token-face`, not on the face alone.
  const ghost = document.createElement('div');
  ghost.className = 'bronze-token hand-card placement-token';
  ghost.append(face.cloneNode(true));
  ghost.removeAttribute('id');
  ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  ghost.classList.add('placement-token');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  Object.assign(ghost.style, {position:'fixed', left:a.left+'px', top:a.top+'px', width:a.width+'px', height:a.height+'px', margin:'0', pointerEvents:'none', zIndex:'10000'});
  const visibility = source.style.visibility;
  source.style.visibility = 'hidden';
  document.body.append(ghost);
  // The ground shadow stays on the objective while the piece rises above it.
  const shadow = document.createElement('span');
  shadow.className = 'placement-shadow';
  shadow.setAttribute('aria-hidden', 'true');
  Object.assign(shadow.style, {position:'fixed',left:b.left+b.width/2-size/2+'px',top:b.bottom-58+'px',width:size+'px',height:'20px',background:'#241b14',borderRadius:'50%',filter:'blur(9px)',pointerEvents:'none',zIndex:'9998'});
  document.body.append(shadow);
  const lift = Math.min(100, Math.max(60, b.height * .3));
  const raised = Math.max(scale * 1.5, .95);
  const shadowAnimation = shadow.animate([
    {transform:'scale(.7)',opacity:0,offset:0},
    {transform:'scale(1.35)',opacity:.2,offset:.55},
    {transform:'scale(1.35)',opacity:.2,offset:.72},
    {transform:'scale(.8)',opacity:.65,offset:1}
  ], {duration:540/ctx.getSpeed(),fill:'forwards'});
  const animation = ghost.animate([
    {transform:'translate(0,0) rotate(-5deg) scale(1)', filter:'drop-shadow(0 12px 8px #0006)', offset:0,easing:'cubic-bezier(.16,.8,.25,1)'},
    {transform:`translate(${x}px,${y-lift}px) rotate(7deg) scale(${raised})`, filter:'drop-shadow(0 30px 18px #0003)', offset:.55,easing:'ease-out'},
    {transform:`translate(${x}px,${y-lift-5}px) rotate(5deg) scale(${raised*1.02})`, filter:'drop-shadow(0 32px 18px #0003)', offset:.72,easing:'cubic-bezier(.65,0,1,.55)'},
    {transform:`translate(${x}px,${y}px) rotate(-2deg) scale(${scale})`, filter:'drop-shadow(0 2px 1px #000b)', offset:1}
  ], {duration:540/ctx.getSpeed(), fill:'forwards'});
  cleanups.push(() => { animation.cancel(); shadowAnimation.cancel(); shadow.remove(); ghost.remove(); source.style.visibility = visibility; });
  await ctx.wait(540);
  animation.cancel();
  shadowAnimation.cancel();
  shadow.remove();
  ghost.remove();
}

export function tokenImpact(target, token, ctx, cleanups) {
  if (!target || matchMedia('(prefers-reduced-motion: reduce)').matches || ctx.isSkipping()) return;
  const animate = (node, frames, duration) => {
    if (!node) return;
    const animation = node.animate(frames, {duration:duration/ctx.getSpeed(), easing:'ease-out'});
    cleanups.push(() => animation.cancel());
  };
  animate(target, [{transform:'translateY(0)'},{transform:'translateY(3px)',offset:.18},{transform:'translateY(-1px)',offset:.5},{transform:'translateY(0)'}], 230);
  animate(token, [{transform:'scale(1.08) rotate(-6deg)'},{transform:'translateY(-7px) scale(1.02) rotate(2deg)',offset:.4},{transform:'translateY(0) scale(1) rotate(0)'}], 310);
  const b = (token ?? target).getBoundingClientRect();
  const ring = document.createElement('span');
  ring.setAttribute('aria-hidden','true');
  Object.assign(ring.style, {position:'fixed',left:b.left+b.width/2-26+'px',top:b.top+b.height/2-10+'px',width:'52px',height:'20px',border:'2px solid #c6ab75',borderRadius:'50%',boxShadow:'0 0 9px #a98a5266',pointerEvents:'none',zIndex:'9999'});
  document.body.append(ring);
  animate(ring,[{transform:'scale(.5)',opacity:.8},{transform:'scale(2.1)',opacity:0}],320);
  cleanups.push(() => ring.remove());
}
