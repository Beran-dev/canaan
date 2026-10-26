const { _electron } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const out=path.join(root,'work/bronze-feedback'); fs.mkdirSync(out,{recursive:true});
 const env={...process.env,CANAAN_TEST_USER_DATA:fs.mkdtempSync(path.join(out,'profile-'))}; delete env.ELECTRON_RUN_AS_NODE;
 const app=await _electron.launch({executablePath:path.join(root,'out/bronze-parchment/Canaan-win32-x64/Canaan.exe'),args:[],env});
 try {
 const page=await app.firstWindow(); await page.waitForSelector('[data-start]'); await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].webContents.removeAllListeners('will-navigate')); await page.goto('http://127.0.0.1:5176/?engine=v2'); const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.locator('[data-start]').click(); await page.locator('[data-seed]').fill('20261025');await page.locator('[data-depart]').click();await page.waitForSelector('.hand-cards .bronze-token');
 const results=[];
 for(const w of [704,1023,390,1440]){ await page.mouse.move(0,0);
 await app.evaluate(({BrowserWindow},w)=>BrowserWindow.getAllWindows()[0].setContentSize(w,850),w);
 await page.waitForTimeout(300);
 const data=await page.evaluate(()=>({width:innerWidth,overlap:document.querySelector('.hand-cards').classList.contains('has-overlap'), captions:[...document.querySelectorAll('.hand-cards .token-caption')].every(e=>getComputedStyle(e).display==='none'), objectives:[...document.querySelectorAll('.objective-content')].map(e=>({height:e.clientHeight,scroll:e.scrollHeight})),domains:getComputedStyle(document.querySelector('.hand-cards .card-domains')).flexDirection}));
 await page.locator('.hand-cards .bronze-token').first().hover(); await page.waitForSelector('.token-tooltip:popover-open');
 const box=await page.locator('.token-tooltip:popover-open').boundingBox();if(box.x<0||box.y<0||box.x+box.width>w)throw Error('tooltip outside');
 await page.screenshot({path:path.join(out,`plateau-${w}.png`)});
 await page.mouse.move(0,0);
 await page.locator('#objective-main .v2-objective-info').click();
 await page.screenshot({path:path.join(out,`detail-${w}.png`)});
 const dialog=await page.locator('.game-dialog').boundingBox();
 if(dialog.x<0||dialog.y<0||dialog.x+dialog.width>w)throw Error('dialog outside');
 await page.getByRole('button',{name:'Reprendre',exact:true}).click();
 results.push({...data,dialog});
 }
 fs.writeFileSync(path.join(out,'smoke.json'),JSON.stringify({results,errors},null,2)); console.log(JSON.stringify({results,errors}));
 } finally {await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1});






