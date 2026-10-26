const {chromium}=require('playwright');const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');const {spawn}=require('node:child_process');const {once}=require('node:events');
(async()=>{
 const base=path.resolve(__dirname,'..'),out=path.join(base,'work/resource-parchment-2026-10-26');fs.mkdirSync(out,{recursive:true});
 const server=spawn(process.execPath,[path.join(base,'scripts/serve.mjs')],{cwd:base,env:{...process.env,PORT:'5186'},windowsHide:true});let browser;
 try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Test server exited')})]);
  browser=await chromium.launch({channel:'msedge',headless:true});const p=await browser.newPage();p.setDefaultTimeout(15000);const errors=[],measurements=[];p.on('pageerror',e=>errors.push(e.message));
  for(const [width,height] of [[1280,900],[1103,850],[900,720],[390,690]]){
   await p.setViewportSize({width,height});await p.goto('http://127.0.0.1:5186/?engine=v2');await p.evaluate(()=>localStorage.clear());await p.reload();await p.locator('[data-start]').click();await p.locator('[data-depart]').click();await p.waitForSelector('.v2-shell[data-resolving="false"]');await p.evaluate(()=>document.fonts.ready);
   const m=await p.locator('.resources').evaluate(e=>{
    const box=e.getBoundingClientRect(),paper=getComputedStyle(e,'::before'),s=getComputedStyle(e);
    const buttons=[...e.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width>0).map(b=>{const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {label:b.getAttribute('aria-label')||b.textContent.trim(),upright:getComputedStyle(b).transform==='none',hit:hit===b||b.contains(hit),inside:r.left>=box.left&&r.right<=box.right+1&&r.top>=box.top&&r.bottom<=box.bottom+1}});
    return {width:innerWidth,documentWidth:document.documentElement.scrollWidth,box:{x:box.x,y:box.y,width:box.width,height:box.height},paper:{width:parseFloat(paper.width),height:parseFloat(paper.height),transform:paper.transform,pointer:paper.pointerEvents},border:s.borderImageSource,buttons};
   });
   assert.ok(m.documentWidth<=width+1);assert.ok(Math.abs(m.paper.width-m.box.height)<1&&Math.abs(m.paper.height-m.box.width)<1,JSON.stringify(m));assert.ok(m.paper.transform.startsWith('matrix(0, 1, -1, 0,'),JSON.stringify(m));assert.equal(m.paper.pointer,'none');assert.equal(m.border,'none');assert.ok(m.buttons.every(b=>b.upright&&b.hit&&b.inside),JSON.stringify(m));measurements.push(m);
   await p.screenshot({path:path.join(out,`plateau-${width}.png`)});await p.locator('.resources').screenshot({path:path.join(out,`registre-${width}.png`)});
   await p.locator('[data-zone="deck"]').click();await p.getByRole('button',{name:'Reprendre',exact:true}).click();
   if(width>620){await p.locator('.journal [data-log]').click();await p.getByRole('button',{name:'Reprendre',exact:true}).click();}
  }
  assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'smoke.json'),JSON.stringify({measurements,errors},null,2));console.log(JSON.stringify({formats:measurements.length,errors}));
 }finally{await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
