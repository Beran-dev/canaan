// Transient presentation coordinates only; never part of a save or command.
const releases = new WeakMap();
export function rememberTokenRelease(card, rect) { releases.set(card, rect); }

export async function placeToken(source, target, ctx, cleanups) {
  const release = releases.get(source);
  releases.delete(source);
  if (!source || !target || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const face = source.querySelector('.token-face') ?? source;
  const a = release ?? face.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = Math.min(96, b.width * .55);
  const x = b.left + b.width / 2 - a.left - a.width / 2;
  const y = b.bottom - 48 - a.top - a.height / 2;
  const scale = size / a.width;
  const ghost = face.cloneNode(true);
  ghost.removeAttribute('id');
  ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  ghost.classList.add('placement-token');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.inert = true;
  Object.assign(ghost.style, {position:'fixed', left:a.left+'px', top:a.top+'px', width:a.width+'px', height:a.height+'px', margin:'0', pointerEvents:'none', zIndex:'10000'});
  const visibility = source.style.visibility;
  source.style.visibility = 'hidden';
  document.body.append(ghost);
  const animation = ghost.animate([
    {transform:'translate(0,0) rotate(-5deg) scale(1)', filter:'drop-shadow(0 20px 10px #0008)', offset:0},
    {transform:`translate(${x}px,${y-36}px) rotate(4deg) scale(${scale*1.15})`, filter:'drop-shadow(0 25px 12px #0007)', offset:.58},
    {transform:`translate(${x}px,${y}px) rotate(-2deg) scale(${scale})`, filter:'drop-shadow(0 2px 1px #000b)', offset:1}
  ], {duration:340/ctx.getSpeed(), easing:'cubic-bezier(.45,0,.8,.5)', fill:'forwards'});
  cleanups.push(() => { animation.cancel(); ghost.remove(); source.style.visibility = visibility; });
  await ctx.wait(340);
  animation.cancel();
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
  animate(token, [{transform:'scale(1.2,.82) rotate(-6deg)'},{transform:'translateY(-7px) scale(.96,1.06) rotate(2deg)',offset:.4},{transform:'translateY(0) scale(1) rotate(0)'}], 310);
  const b = (token ?? target).getBoundingClientRect();
  const ring = document.createElement('span');
  ring.setAttribute('aria-hidden','true');
  Object.assign(ring.style, {position:'fixed',left:b.left+b.width/2-26+'px',top:b.top+b.height/2-10+'px',width:'52px',height:'20px',border:'2px solid #c6ab75',borderRadius:'50%',boxShadow:'0 0 9px #a98a5266',pointerEvents:'none',zIndex:'9999'});
  document.body.append(ring);
  animate(ring,[{transform:'scale(.5)',opacity:.8},{transform:'scale(2.1)',opacity:0}],320);
  cleanups.push(() => ring.remove());
}
