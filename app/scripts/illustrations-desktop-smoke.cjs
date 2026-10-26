const {_electron:electron}=require('playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const base=path.resolve(__dirname,'..'),version=process.env.CANAAN_ART_VERSION||'0.3.0',release=process.env.CANAAN_ART_RELEASE||'out/illustrated-0.3.0';
  const out=process.env.CANAAN_ART_DESKTOP_OUT?path.resolve(process.env.CANAAN_ART_DESKTOP_OUT):path.join(base,'work/illustrations/desktop');await fs.mkdir(out,{recursive:true});
  const profile=await fs.mkdtemp(path.join(out,'profile-'));
  const executablePath=path.join(base,release,'Canaan-win32-x64/Canaan.exe');
  const env={...process.env,CANAAN_TEST_USER_DATA:profile};delete env.ELECTRON_RUN_AS_NODE;
  const app=await electron.launch({executablePath,env});
  const errors=[],external=[];
  try {
    const p=await app.firstWindow();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
    await p.waitForSelector('[data-start]');
    const info=await app.evaluate(({app})=>({version:app.getVersion(),profile:app.getPath('userData')}));assert.equal(info.version,version);assert.equal(path.resolve(info.profile),profile);
    await p.locator('[data-start]').click();await p.locator('[data-depart]').click();await p.waitForSelector('.v2-shell[data-resolving="false"]');
    const files=await p.evaluate(async()=>{
      const {ILLUSTRATIONS}=await import('/src/infrastructure/illustration-manifest.js');
      return Promise.all(Object.values(ILLUSTRATIONS).map(name=>new Promise(resolve=>{const image=new Image();image.onload=()=>resolve({name,ok:true,width:image.naturalWidth});image.onerror=()=>resolve({name,ok:false});image.src='/public/assets/illustrations/'+name;})));
    });
    assert.equal(files.length,121);assert.ok(files.every(f=>f.ok&&f.width>=512),JSON.stringify(files.filter(f=>!f.ok)));
    await p.screenshot({path:path.join(out,'plateau.png')});
    assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
    await fs.writeFile(path.join(out,'smoke.json'),JSON.stringify({executablePath,info,files,errors,external},null,2));
    console.log(JSON.stringify({version:info.version,decoded:files.length,errors,external}));
  } finally {
    const exited=new Promise(resolve=>app.process().once('exit',resolve));
    await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().forEach(w=>w.close()));
    await exited;
  }
})().catch(e=>{console.error(e);process.exitCode=1});
