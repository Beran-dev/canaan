/** Roll parchment in either direction without changing the board's layout. */
export function rollObjective(node, ctx, cleanups, {opening = false, delay = 0} = {}) {
  if (!node || ctx.isSkipping()) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animate = (element, frames, duration, easing = 'ease-in-out') => {
    const animation = element.animate(opening ? [...frames].reverse() : frames, {duration:duration/ctx.getSpeed(),delay:delay/ctx.getSpeed(),easing,fill:'both'});
    cleanups.push(() => animation.cancel());
  };
  if (reduced || node.classList.contains('main-objective')) {
    animate(node,[{opacity:1},{opacity:0}],160);
    return;
  }
  const rect = node.getBoundingClientRect();
  const paper = getComputedStyle(node, '::before');
  const left = rect.left + (parseFloat(paper.left) || 0);
  const top = rect.top + (parseFloat(paper.top) || 0);
  const right = rect.right - (parseFloat(paper.right) || 0);
  const bottom = rect.bottom - (parseFloat(paper.bottom) || 0);
  const b = {left,top,right,bottom,width:right-left,height:bottom-top};
  const art = paper.backgroundImage;
  const rollerWidth = Math.min(24, b.width * .12);
  const travel = b.width / 2 - rollerWidth;
  // Only the visible paper closes; its reserved slot and adjacent cards stay put.
  animate(node,[{clipPath:'inset(-24px -12px)'},{clipPath:'inset(-24px 46%)'}],480);
  const content = node.querySelector('.objective-content');
  if (content) animate(content,[{opacity:1},{opacity:0}],220);
  for (const right of [false,true]) {
    const roller = document.createElement('span');
    roller.className = opening ? 'objective-opening-roller' : 'objective-closing-roller';
    roller.setAttribute('aria-hidden','true');
    Object.assign(roller.style, {
      position:'fixed',left:(right ? b.right-rollerWidth : b.left)+'px',top:b.top+'px',
      width:rollerWidth+'px',height:b.height+'px',pointerEvents:'none',zIndex:'9000',
      backgroundImage:art,backgroundSize:`${b.width}px ${b.height}px`,
      backgroundPosition:right?'right center':'left center',backgroundRepeat:'no-repeat',
      filter:'drop-shadow(2px 2px 3px #32200d88)'
    });
    document.body.append(roller);
    animate(roller,[{transform:'translateX(0)'},{transform:`translateX(${right?-travel:travel}px)`}],480);
    cleanups.push(() => roller.remove());
  }
}
