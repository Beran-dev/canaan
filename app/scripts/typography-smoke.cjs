const {chromium}=require('playwright');const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');const {spawn}=require('node:child_process');const {once}=require('node:events');
(async()=>{
 const base=path.resolve(__dirname,'..'),out=path.join(base,'work/typography-2026-10-26');fs.mkdirSync(out,{recursive:true});
 const server=spawn(process.execPath,[path.join(base,'scripts/serve.mjs')],{cwd:base,env:{...process.env,PORT:'5184'},windowsHide:true});let browser;
 try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Test server exited')})]);
  browser=await chromium.launch({channel:'msedge',headless:true});const p=await browser.newPage();p.setDefaultTimeout(15000);
  const errors=[],failed=[],external=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)failed.push(r.url())});p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:5184/'))external.push(r.url());});
  const measurements=[];const platformFonts=[];const accentFonts=[];
  async function fonts(){await p.evaluate(async()=>{await Promise.all(['400 22px "Cinzel"','500 20px Alegreya','italic 500 20px Alegreya','400 14px "Alegreya Sans"','500 14px "Alegreya Sans"','700 14px "Alegreya Sans"'].map(f=>document.fonts.load(f,'É À Ç Œ œ Ù è é à ç û œil cœur 0123456789')));await document.fonts.ready;});}
  async function snap(name,width){
   await fonts();
   const m=await p.evaluate(name=>({name,width:innerWidth,documentWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('.objective-content,.menu-copy,.caravan-option,.expedition-options,.journey-content,.card-name')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&e.scrollWidth>e.clientWidth+2}).map(e=>({name:e.className,width:e.clientWidth,scroll:e.scrollWidth})),objectives:[...document.querySelectorAll('.objective-content')].map(e=>({width:e.clientWidth,height:e.clientHeight,scroll:e.scrollHeight})),faces:[...document.fonts].map(f=>({family:f.family,status:f.status}))}),name);
   assert.ok(m.documentWidth<=width+1,JSON.stringify(m));assert.deepEqual(m.overflow,[],JSON.stringify(m));assert.ok(m.faces.every(f=>f.status==='loaded'));
   const detailBounds=await p.evaluate(()=>[...document.querySelectorAll('.game-dialog[open]:has(.v2-detail-list)')].map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e),h=e.querySelector('h2').getBoundingClientRect(),b=e.querySelector('.primary-button').getBoundingClientRect();return{top:r.top,bottom:r.bottom,height:innerHeight,heading:h.top,button:b.bottom,innerTop:r.top+parseFloat(s.borderTopWidth)+parseFloat(s.paddingTop),innerBottom:r.bottom-parseFloat(s.borderBottomWidth)-parseFloat(s.paddingBottom)}}));
   for(const d of detailBounds)assert.ok(d.top>=0&&d.bottom<=d.height&&d.heading>=d.innerTop-1&&d.button<=d.innerBottom+1,JSON.stringify(d));
   measurements.push(m);await p.screenshot({path:path.join(out,`${name}-${width}.png`),fullPage:name!=='plateau'});
  }
  for(const [width,height] of [[1280,900],[1103,850],[900,720],[390,690]]){
   await p.setViewportSize({width,height});await p.goto('http://127.0.0.1:5184/?engine=v2');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForSelector('[data-start]');await snap('accueil',width);
   if(width===1280){
    const cdp=await p.context().newCDPSession(p);await cdp.send('DOM.enable');await cdp.send('CSS.enable');
    const root=await cdp.send('DOM.getDocument');for(const selector of ['.menu-copy h1','.menu-copy h2','.menu-copy > p:not(.eyebrow)']){const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.root.nodeId,selector});platformFonts.push({selector,...await cdp.send('CSS.getPlatformFontsForNode',{nodeId})});}
    assert.ok(platformFonts[0].fonts.some(f=>f.familyName.includes('Cinzel')));assert.ok(platformFonts[1].fonts.some(f=>f.familyName==='Alegreya'));assert.ok(platformFonts[2].fonts.some(f=>f.familyName==='Alegreya Sans'));
    for(const family of ['Cinzel','Alegreya','Alegreya Sans']) {
      await p.evaluate(async family=>{document.querySelector('#font-probe')?.remove();const e=document.createElement('span');e.id='font-probe';e.style=`position:fixed;left:-10000px;top:0;font:400 28px "${family}";font-variant-numeric:lining-nums tabular-nums;`;e.textContent='Éclaireuse Cœur Œuvre Île Ça éèàçû 0123456789';document.body.append(e);e.getBoundingClientRect();await new Promise(requestAnimationFrame);},family);
      const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.root.nodeId,selector:'#font-probe'});const result=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});accentFonts.push({family,...result});assert.ok(result.fonts.length>0&&result.fonts.every(f=>f.familyName===family),JSON.stringify({family,...result}));
    }
    const digits=await p.evaluate(()=>{const e=document.querySelector('#font-probe');e.style.fontFamily='"Alegreya Sans"';e.textContent='11111';const narrow=e.getBoundingClientRect().width;e.textContent='88888';const wide=e.getBoundingClientRect().width;e.remove();return {narrow,wide};});assert.ok(digits.narrow>0&&Math.abs(digits.narrow-digits.wide)<.1,JSON.stringify(digits));await cdp.detach();if(process.argv.includes('--probe-only'))break;
   }
   await p.locator('[data-settings]').click();await snap('parametres',width);await p.getByRole('button',{name:'Reprendre',exact:true}).click();
   await p.locator('[data-start]').click();await snap('preparatifs',width);await p.locator('[data-seed]').fill('42');await p.locator('[data-depart]').click();await p.waitForSelector('.v2-shell[data-resolving="false"]');await snap('plateau',width);
   await p.locator('#objective-main [data-info]').click();await snap('detail',width);await p.getByRole('button',{name:'Reprendre',exact:true}).click();
   await p.locator('[data-rules]').click();await snap('regles',width);await p.getByRole('button',{name:'Reprendre',exact:true}).click();
   await p.locator('[data-route]').click();await snap('trajet',width);
   await p.evaluate(async()=>{const {createRegionEngine}=await import('/src/application/v2/createRegionEngine.js');const {CampScreen}=await import('/src/ui/v2/JourneyScreens.js');const s=createRegionEngine({journey:true}).createRun({seed:42});s.journey.healingRemaining=4;const m=s.zones.hand.find(c=>c.type==='minion');if(m)m.hp=1;const noop=()=>{};document.querySelector('#app').replaceChildren(CampScreen(s,{onHeal:noop,onLeave:noop,onMenu:noop,onSettings:noop,onPage:noop}));});await snap('camp',width);
   await p.evaluate(async()=>{const {createRegionEngine}=await import('/src/application/v2/createRegionEngine.js');const {EndScreen}=await import('/src/ui/v2/EndScreen.js');const s=createRegionEngine({journey:true}).createRun({seed:42});s.phase='lost';s.defeatReason='blocked';const noop=()=>{};document.querySelector('#app').replaceChildren(EndScreen(s,{seed:42,difficulty:'normal'},{onNew:noop,onReplay:noop,onMenu:noop,onExport:noop,onObjective:noop}));});await snap('bilan',width);
  }
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);assert.deepEqual(external,[]);fs.writeFileSync(path.join(out,process.argv.includes('--probe-only')?'font-probe.json':'smoke.json'),JSON.stringify({measurements,platformFonts,accentFonts,errors,failed,external},null,2));console.log(JSON.stringify({screens:measurements.length,platformFonts,accentFonts,errors,failed,external}));
 }finally{await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
