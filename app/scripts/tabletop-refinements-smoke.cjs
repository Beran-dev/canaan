const {chromium}=require('playwright');const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
(async()=>{
 const out=path.resolve(__dirname,'../work/tabletop-refinements');fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));const results=[];
 for(const [width,height] of [[1120,850],[704,850],[1280,720],[390,690]]){
 await page.setViewportSize({width,height});await page.goto('http://127.0.0.1:5176/?engine=v2');await page.evaluate(()=>localStorage.clear());await page.reload();await page.locator('[data-start]').click();await page.locator('[data-seed]').fill('3188866854');await page.locator('[data-depart]').click();await page.waitForSelector('.hand-cards .bronze-token');await page.waitForSelector('.v2-shell[data-resolving="false"]');await page.waitForTimeout(100);
 const data=await page.evaluate(()=>({width:innerWidth,height:innerHeight,doc:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],hand:document.querySelector('.hand-panel').getBoundingClientRect().height,objectives:[...document.querySelectorAll('.objective-content')].map(e=>({height:e.clientHeight,scroll:e.scrollHeight})),domains:[...document.querySelectorAll('.hand-cards .domain-value')].map(e=>({background:getComputedStyle(e).backgroundColor,opacity:getComputedStyle(e).opacity})),resources:{height:document.querySelector('.resources').clientHeight,scroll:document.querySelector('.resources').scrollHeight}}));
 assert.deepEqual(data.doc,[width,height]);assert.ok(data.objectives.every(e=>e.scroll<=e.height+1));assert.ok(data.domains.every(e=>e.opacity==='1'&&!e.background.startsWith('rgba')));
 await page.screenshot({path:path.join(out,`plateau-${width}.png`)});
 await page.locator('.hand-cards .bronze-token').first().hover();await page.waitForSelector('.token-tooltip:popover-open');
 if(width>620){await page.locator('[data-zone="deck"]').click();await page.getByRole('button',{name:'Reprendre',exact:true}).click();}
 const member=page.locator('.hand-cards .bronze-token:not(.power-card)').first();const id=await member.getAttribute('data-card-id');await member.click();await page.locator('#objective-main .objective-target').click();await page.waitForFunction(id=>!document.querySelector('.hand-cards [data-card-id="'+id+'"]'),id);
 if(width===1120){const next=page.locator('.hand-cards .bronze-token:not(.power-card)').first();const nextId=await next.getAttribute('data-card-id');await page.waitForSelector('.v2-shell[data-resolving=false]');await next.dragTo(page.locator('#objective-main'));await page.waitForFunction(id=>!document.querySelector('.hand-cards [data-card-id="'+id+'"]'),nextId);}
 results.push(data);
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'smoke.json'),JSON.stringify({results,errors},null,2));console.log(JSON.stringify({results,errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

