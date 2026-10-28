const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1001,height:850}});
  await page.goto('http://127.0.0.1:5176/?engine=v2');
  const result=await page.evaluate(async()=>{
   const {placeToken,tokenImpact,rememberTokenRelease}=await import('/src/ui/v2/TokenPlacement.js');
   const source=document.createElement('div'),target=document.createElement('div'),token=document.createElement('div');
   source.className='bronze-token hand-card';
   source.innerHTML='<span class="token-face"><span class="card-art portrait"></span></span>';
   source.style.cssText='position:fixed;left:30px;top:600px;width:120px;height:120px';
   target.style.cssText='position:fixed;left:200px;top:200px;width:200px;height:300px';
   token.style.cssText='width:32px;height:32px';target.append(token);document.body.append(source,target);
   const cleanups=[],ctx={getSpeed:()=>1,isSkipping:()=>false,wait:ms=>new Promise(r=>setTimeout(r,ms))};
   rememberTokenRelease(source,{left:250,top:350,width:120,height:120});
   const flight=placeToken(source,target,ctx,cleanups);
   const hidden=source.style.visibility==='hidden';
   const releaseUsed=document.querySelector('.placement-token').style.left==='250px';
   const copiedFace=document.querySelector('.placement-token .token-face');
   const shapePreserved=getComputedStyle(copiedFace).backgroundImage.includes('bronze-medallion')&&getComputedStyle(copiedFace.querySelector('.card-art')).borderRadius==='50%';
   copiedFace.classList.add('is-power-token');
   const hexPreserved=getComputedStyle(copiedFace).backgroundImage.includes('bronze-power-hexagon')&&getComputedStyle(copiedFace.querySelector('.card-art')).clipPath.startsWith('polygon(');
   copiedFace.classList.remove('is-power-token');
   const frames=document.querySelector('.placement-token').getAnimations()[0].effect.getKeyframes();
   const elevated=frames.length===4&&frames[2].offset===.72&&!!document.querySelector('.placement-shadow');
   await flight;tokenImpact(target,token,ctx,cleanups);
   const impact=target.getAnimations().length===1&&token.getAnimations().length===1;
   await ctx.wait(340);cleanups.forEach(fn=>fn());
   const cleaned=!document.querySelector('.placement-token,.placement-shadow')&&source.style.visibility==='';
   source.remove();target.remove();return {hidden,releaseUsed,shapePreserved,hexPreserved,elevated,impact,cleaned};
  });
  assert.deepEqual(result,{hidden:true,releaseUsed:true,shapePreserved:true,hexPreserved:true,elevated:true,impact:true,cleaned:true});
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await page.evaluate(async()=>{const {placeToken}=await import('/src/ui/v2/TokenPlacement.js');await placeToken(document.body,document.body,{},[]);return document.querySelectorAll('.placement-token').length;}),0);
  console.log('Chute, origine du dépôt, impact, nettoyage et mouvement réduit : OK.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
