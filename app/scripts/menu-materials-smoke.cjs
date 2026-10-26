const {chromium}=require('playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
(async()=>{
 const root=path.resolve(__dirname,'..'),out=path.join(root,'work/menu-materials');fs.mkdirSync(out,{recursive:true});
 const env={...process.env,CANAAN_TEST_USER_DATA:fs.mkdtempSync(path.join(out,'profile-'))};delete env.ELECTRON_RUN_AS_NODE;
 const app=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await app.newPage();page.setDefaultTimeout(15000);await page.goto('http://127.0.0.1:5176/?engine=v2',{timeout:15000});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));const measurements=[];
 async function snap(name,width){console.log(name,width);await page.waitForTimeout(120);measurements.push(await page.evaluate(name=>({name,width:innerWidth,scroll:document.documentElement.scrollWidth,dialogs:[...document.querySelectorAll('dialog[open]')].map(e=>({width:e.clientWidth,scroll:e.scrollWidth,height:e.clientHeight,scrollHeight:e.scrollHeight}))}),name));await page.screenshot({path:path.join(out,`${name}-${width}.png`),fullPage:true});assert.ok(measurements.at(-1).scroll<=width);}
 for(const width of [1280,390]){
 await page.evaluate(()=>localStorage.clear()); await page.setViewportSize({width,height:width===390?690:800});
 await page.goto('http://127.0.0.1:5176/?engine=v2',{timeout:15000});
 await snap('accueil',width);await page.locator('[data-settings]').click();await snap('parametres',width);await page.getByRole('button',{name:'Reprendre',exact:true}).click();
 await page.locator('[data-start]').click();await snap('preparatifs',width);await page.locator('[data-seed]').fill('20261025');await page.locator('[data-depart]').click();await page.locator('[data-route]').click();await snap('trajet',width);
 await page.evaluate(async()=>{
 const {createRegionEngine}=await import('/src/application/v2/createRegionEngine.js');const {CampScreen}=await import('/src/ui/v2/JourneyScreens.js');const e=createRegionEngine({journey:true}),s=e.createRun({seed:42});s.journey.healingRemaining=4;const m=s.zones.hand.find(c=>c.type==='minion');if(m)m.hp=1;
 const noop=()=>{};document.querySelector('#app').replaceChildren(CampScreen(s,{onHeal:noop,onLeave:noop,onMenu:noop,onSettings:noop,onPage:noop}));
 });await snap('camp',width);
 await page.evaluate(async()=>{
 const {createRegionEngine}=await import('/src/application/v2/createRegionEngine.js');const {EndScreen}=await import('/src/ui/v2/EndScreen.js');const s=createRegionEngine({journey:true}).createRun({seed:42});s.phase='lost';s.defeatReason='blocked';const noop=()=>{};
 document.querySelector('#app').replaceChildren(EndScreen(s,{seed:42,difficulty:'normal'},{onNew:noop,onReplay:noop,onMenu:noop,onExport:noop,onObjective:noop}));
 });await snap('bilan',width);await page.locator('[data-tab="goals"]').click();await snap('bilan-objectifs',width);
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'smoke.json'),JSON.stringify({measurements,errors},null,2));console.log(JSON.stringify({measurements,errors}));
 }finally{await app.close();}
})().catch(e=>{console.error(e);process.exitCode=1});





