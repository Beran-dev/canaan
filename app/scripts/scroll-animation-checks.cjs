const assert=require('node:assert/strict'),path=require('node:path');
exports.checkScrollAnimation=async(page,out,label)=>{
 const target=page.locator('.story-unfurl').first();
 await target.scrollIntoViewIfNeeded();
 const frames=await target.evaluate(el=>{
  const animations=el.getAnimations({subtree:true});
  const samples=[0,450,900,1400].map(time=>{
   for(const a of animations){a.pause();a.currentTime=time;}
   const r=el.getBoundingClientRect(),ink=getComputedStyle(el.querySelector('p')),style=getComputedStyle(el);
   return {width:r.width,height:r.height,top:r.top,paper:getComputedStyle(el,"::before").transform,opacity:Number(ink.opacity)};
  });
  return {count:animations.length,samples};
 });
 assert.ok(frames.count>=3);assert.ok(frames.samples[0].opacity<0.01);assert.equal(frames.samples[3].opacity,1);assert.equal(frames.samples[2].opacity,0);assert.notEqual(frames.samples[0].paper,frames.samples[3].paper);
 for(const f of frames.samples){assert.equal(f.width,frames.samples[0].width);assert.equal(f.height,frames.samples[0].height);assert.equal(f.top,frames.samples[0].top);}
 for(const time of [180,450,1100]){
  await target.evaluate((el,time)=>el.getAnimations({subtree:true}).forEach(a=>a.currentTime=time),time);
  await page.screenshot({path:path.join(out,label+'-opening-'+time+'.png')});
 }
 await page.emulateMedia({reducedMotion:'reduce'});
 const reduced=await target.evaluate(el=>({clip:getComputedStyle(el).clipPath,opacity:getComputedStyle(el.querySelector('p')).opacity,roll:getComputedStyle(el,'::before').display,active:el.getAnimations({subtree:true}).length}));
 assert.equal(reduced.clip,'none');assert.equal(reduced.opacity,'1');assert.equal(reduced.roll,'block');assert.equal(reduced.active,0);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await target.evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>a.finish()));
 return {label,frames,reduced};
};
