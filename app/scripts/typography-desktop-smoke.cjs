const {_electron:electron}=require('playwright');const fs=require('node:fs/promises');const path=require('node:path');const assert=require('node:assert/strict');
(async()=>{
 const base=path.resolve(__dirname,'..'),version=process.env.CANAAN_TYPE_VERSION||'0.3.4',release=process.env.CANAAN_TYPE_RELEASE||'out/resource-parchment-0.3.4';
 const out=process.env.CANAAN_TYPE_OUT?path.resolve(process.env.CANAAN_TYPE_OUT):path.join(base,'work/resource-parchment-2026-10-26/desktop');await fs.mkdir(out,{recursive:true});
 const profile=await fs.mkdtemp(path.join(out,'profile-')),executablePath=path.join(base,release,'Canaan-win32-x64/Canaan.exe');const env={...process.env,CANAAN_TEST_USER_DATA:profile};delete env.ELECTRON_RUN_AS_NODE;
 const app=await electron.launch({executablePath,env});const errors=[],failed=[],external=[];
 try{
  const p=await app.firstWindow();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)failed.push(r.url())});p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});await p.waitForSelector('[data-start]');
  const info=await app.evaluate(({app})=>({version:app.getVersion(),profile:app.getPath('userData')}));assert.equal(info.version,version);assert.equal(path.resolve(info.profile),profile);
  const fonts=await p.evaluate(async()=>{await Promise.all(['400 22px "Cinzel"','500 20px Alegreya','italic 500 20px Alegreya','400 14px "Alegreya Sans"','500 14px "Alegreya Sans"','700 14px "Alegreya Sans"'].map(f=>document.fonts.load(f,'Éclaireuse Cœur Œuvre Île Ça éèàçû 0123456789')));await document.fonts.ready;return [...document.fonts].map(f=>({family:f.family,weight:f.weight,status:f.status}));});assert.equal(fonts.length,6);assert.ok(fonts.every(f=>f.status==='loaded'));
  const cdp=await p.context().newCDPSession(p);await cdp.send('DOM.enable');await cdp.send('CSS.enable');const root=await cdp.send('DOM.getDocument');const used=[];
  for(const [selector,family] of [['.menu-copy h1','Cinzel'],['.menu-copy h2','Alegreya'],['.menu-copy > p:not(.eyebrow)','Alegreya Sans']]){const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.root.nodeId,selector});const result=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});assert.ok(result.fonts.some(f=>f.familyName===family&&f.isCustomFont));used.push({selector,...result});}await cdp.detach();await p.screenshot({path:path.join(out,'accueil.png')});
  await p.locator('[data-start]').click();await p.locator('[data-depart]').click();await p.waitForSelector('.v2-shell[data-resolving="false"]');
  const paper=await p.locator('.resources').evaluate(e=>({rotation:getComputedStyle(e,'::before').transform,upright:[...e.querySelectorAll('button')].every(b=>getComputedStyle(b).transform==='none')}));assert.ok(paper.rotation.startsWith('matrix(0, 1, -1, 0,')&&paper.upright,JSON.stringify(paper));
  await p.screenshot({path:path.join(out,'plateau.png')});
  await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setContentSize(390,690));await p.locator('[data-rules]').click();await p.screenshot({path:path.join(out,'regles-390.png')});assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);assert.deepEqual(external,[]);
  const result={info,executablePath,fonts,used,paper,errors,failed,external};await fs.writeFile(path.join(out,'smoke.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 }finally{const exited=new Promise(resolve=>app.process().once('exit',resolve));await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().forEach(w=>w.close()));await exited;}
})().catch(e=>{console.error(e);process.exitCode=1});
