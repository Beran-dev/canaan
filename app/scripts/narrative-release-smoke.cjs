const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const {_electron:electron}=require(process.env.CANAAN_PLAYWRIGHT_MODULE||'playwright');
const {checkDetails}=require('./detail-sheets-checks.cjs');
(async()=>{
 const root=path.resolve(__dirname,'..'),out=path.resolve(root,process.env.CANAAN_RELEASE_PROOF||'work/narrative-release-0.4.0/desktop');await fs.mkdir(out,{recursive:true});
 const profile=await fs.mkdtemp(path.join(out,'profile-')),executablePath=path.join(root,process.env.CANAAN_RELEASE_DIR||'out/narrative-0.4.0-r1','Canaan-win32-x64/Canaan.exe');
 const env={...process.env,CANAAN_TEST_USER_DATA:profile};delete env.ELECTRON_RUN_AS_NODE;
 let app;const errors=[],external=[];
 async function launch(){app=await electron.launch({executablePath,env});const p=await app.firstWindow();p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});await p.waitForSelector('[data-start]');return p;}
 async function close(){if(!app||app.process().exitCode!==null)return;const exited=new Promise(r=>app.process().once('exit',r));await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().forEach(w=>w.close()));await exited;}
 try{
  let p=await launch();const info=await app.evaluate(({app})=>({version:app.getVersion(),profile:app.getPath('userData')}));assert.equal(info.version,'0.4.0');assert.equal(path.resolve(info.profile),profile);
  const reference=JSON.parse(await fs.readFile(path.join(root,'tests/fixtures/v2-diverse-journeys.json'),'utf8'))[0].save;
  const saved={...reference,commands:reference.commands.slice(0,1)};
  await p.evaluate(save=>{localStorage.setItem('canaan.v2.journey-save',JSON.stringify(save));localStorage.setItem('canaan.animation-speed','4');},saved);await p.reload();await p.locator('[data-resume]').click();await p.waitForSelector('.v2-shell[data-resolving="false"]');
  assert.match(await p.locator('.v2-region-heading').textContent(),/Salines de Namar/);
  const before=await p.evaluate(async()=>{const {JourneySession}=await import('/src/application/v2/JourneySession.js');const save=localStorage.getItem('canaan.v2.journey-save');const s=new JourneySession();s.restore(JSON.parse(save));return{save,state:s.getState()};});
  await p.locator('.member-token').first().click();assert.equal(await p.locator('.detail-sheet h2').textContent(),'Eshara');assert.ok(await p.locator('.detail-flavor').textContent());await p.locator('.game-dialog[open] .primary-button').click();
  await close();p=await launch();await p.locator('[data-resume]').click();await p.waitForSelector('.v2-shell[data-resolving="false"]');
  const resumed=await p.evaluate(async()=>{const {JourneySession}=await import('/src/application/v2/JourneySession.js');const save=localStorage.getItem('canaan.v2.journey-save');const s=new JourneySession();s.restore(JSON.parse(save));return{save,state:s.getState()};});assert.deepEqual(resumed,before);
  const files=await p.evaluate(async()=>{const {ILLUSTRATIONS}=await import('/src/infrastructure/illustration-manifest.js');return Promise.all(Object.values(ILLUSTRATIONS).map(async f=>{const img=new Image();img.src='/public/assets/illustrations/'+f;await img.decode();return{file:f,width:img.naturalWidth};}));});assert.equal(files.length,121);assert.ok(files.every(f=>f.width>=512));
  await p.locator('#objective-passage [data-info]').click();assert.equal(await p.locator('.detail-sheet h2').textContent(),'Barrage des pillards');assert.ok(await p.locator('.detail-sheet').textContent().then(t=>t.includes('Approches et gains')));await p.locator('.game-dialog[open] .primary-button').click();
  const details=await checkDetails(p,out,{resize:async width=>{await app.evaluate(({BrowserWindow},size)=>BrowserWindow.getAllWindows()[0].setContentSize(size.width,size.height),{width,height:width===390?690:850});}});
  assert.equal(await p.evaluate(()=>localStorage.getItem('canaan.v2.journey-save')),before.save);
  await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setContentSize(1140,850));
  const assignedId=await p.locator('.hand-card:not(.power-card)').first().getAttribute('data-card-id');await p.locator('.hand-card:not(.power-card)').first().click();await p.locator('[data-objective="main"]').click();await p.waitForSelector('.v2-shell[data-resolving="false"]');assert.equal(await p.locator('#objective-main [data-member-id="'+assignedId+'"]').count(),1);
  const result={info,executablePath,oldJourneySaveResumed:true,relaunchStateIdentical:true,detailConsultationReadOnly:true,liveAssignmentAnimated:true,illustrations:files.length,details,errors,external};assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await fs.writeFile(path.join(out,'smoke.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 }finally{await close();}
})().catch(e=>{console.error(e);process.exitCode=1});
