const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {_electron:electron}=require(process.env.CANAAN_PLAYWRIGHT_MODULE||'playwright');
const {checkProductionMap}=require('./production-map-checks.cjs');
(async()=>{
 const root=path.resolve(__dirname,'..'),out=path.join(root,'work/production-map-2026-10-28/desktop');await fs.mkdir(out,{recursive:true});
 const profile=await fs.mkdtemp(path.join(out,'profile-')),executablePath=path.join(root,'out/production-map-0.4.1/Canaan-win32-x64/Canaan.exe'),env={...process.env,CANAAN_TEST_USER_DATA:profile};delete env.ELECTRON_RUN_AS_NODE;
 let app;const errors=[],external=[];
 try{
  app=await electron.launch({executablePath,env});const p=await app.firstWindow();p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});await p.waitForSelector('[data-start]');
  const info=await app.evaluate(({app})=>({version:app.getVersion(),profile:app.getPath('userData')}));assert.equal(info.version,'0.4.1');assert.equal(path.resolve(info.profile),profile);
  await p.locator('[data-start]').click();await p.locator('[data-seed]').fill('42');await p.locator('[data-depart]').click();await p.waitForSelector('.v2-shell[data-resolving="false"]');
  const save=await p.evaluate(()=>localStorage.getItem('canaan.v2.journey-save'));
  const result=await checkProductionMap(p,out,{resize:async width=>app.evaluate(({BrowserWindow},size)=>BrowserWindow.getAllWindows()[0].setContentSize(size.width,size.height),{width,height:width===390?690:850})});
  assert.equal(await p.evaluate(()=>localStorage.getItem('canaan.v2.journey-save')),save);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  await fs.writeFile(path.join(out,'smoke.json'),JSON.stringify({info,executablePath,checked:result.checked,saveUnchanged:true,errors,external},null,2));console.log(JSON.stringify({version:info.version,checked:result.checked,errors,external}));
 }finally{if(app&&app.process().exitCode===null){const exited=new Promise(r=>app.process().once('exit',r));await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().forEach(w=>w.close()));await exited;}}
})().catch(e=>{console.error(e);process.exitCode=1});
