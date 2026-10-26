const {chromium}=require('playwright');const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');const {spawn}=require('node:child_process');const {once}=require('node:events');
(async()=>{
 const base=path.resolve(__dirname,'..'),out=path.join(base,'work/bronze-lettering-2026-10-26');fs.mkdirSync(out,{recursive:true});
 const server=spawn(process.execPath,[path.join(base,'scripts/serve.mjs')],{cwd:base,env:{...process.env,PORT:'5185'},windowsHide:true});let browser;
 try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Test server exited')})]);
  browser=await chromium.launch({channel:'msedge',headless:true});const p=await browser.newPage();p.setDefaultTimeout(15000);const errors=[],missing=[],external=[],checks=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)missing.push(r.url())});p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:5185/'))external.push(r.url())});
  for(const [width,height] of [[1280,900],[1103,850],[900,720],[390,690]]){
   await p.setViewportSize({width,height});await p.goto('http://127.0.0.1:5185/?engine=v2');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForSelector('[data-start]');
   await p.evaluate(async()=>{await document.fonts.load('800 80px Cinzel','CANAAN');await document.fonts.ready;});
   const measured=await p.locator('.menu-copy h1').evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {width:innerWidth,scroll:document.documentElement.scrollWidth,headingWidth:r.width,headingScroll:e.scrollWidth,family:s.fontFamily,weight:s.fontWeight,background:s.backgroundImage}});
   assert.ok(measured.scroll<=width+1&&measured.headingScroll<=measured.headingWidth+1,JSON.stringify(measured));assert.ok(measured.family.includes('Cinzel')&&!measured.family.includes('Decorative'));assert.equal(measured.weight,'800');checks.push(measured);
   const cdp=await p.context().newCDPSession(p);await cdp.send('DOM.enable');await cdp.send('CSS.enable');const root=await cdp.send('DOM.getDocument');const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.root.nodeId,selector:'.menu-copy h1'});const fonts=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});assert.ok(fonts.fonts.some(f=>f.familyName==='Cinzel'&&f.isCustomFont));await cdp.detach();
   await p.screenshot({path:path.join(out,`accueil-${width}.png`),fullPage:true});
   await p.locator('[data-start]').click();await p.locator('[data-depart]').click();await p.waitForSelector('.v2-shell[data-resolving="false"]');await p.evaluate(()=>document.fonts.ready);
   const header=await p.locator('.wordmark').evaluate(e=>{const r=e.getBoundingClientRect(),h=e.closest('header').getBoundingClientRect(),s=getComputedStyle(e);return{left:r.left,right:r.right,headerLeft:h.left,headerRight:h.right,family:s.fontFamily,weight:s.fontWeight,documentWidth:document.documentElement.scrollWidth}});assert.ok(header.left>=header.headerLeft&&header.right<=header.headerRight&&header.documentWidth<=width+1,JSON.stringify(header));assert.equal(header.weight,'700');await p.screenshot({path:path.join(out,`plateau-${width}.png`)});
  }
  await p.emulateMedia({forcedColors:'active'});await p.reload();await p.waitForSelector('[data-start]');await p.evaluate(()=>document.fonts.ready);const contrast=await p.locator('.menu-copy h1').evaluate(e=>getComputedStyle(e).webkitTextFillColor);assert.notEqual(contrast,'rgba(0, 0, 0, 0)');await p.screenshot({path:path.join(out,'contraste-390.png')});
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);assert.deepEqual(external,[]);fs.writeFileSync(path.join(out,'smoke.json'),JSON.stringify({checks,forcedColors:contrast,errors,missing,external},null,2));console.log(JSON.stringify({views:8,forcedColors:contrast,errors,missing,external}));
 }finally{await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
