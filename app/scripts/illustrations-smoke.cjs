const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
(async()=>{
  const preview=process.argv.includes('--preview');
  const base=path.resolve(__dirname,'..');
  const out=process.env.CANAAN_ART_SMOKE_OUT ? path.resolve(process.env.CANAAN_ART_SMOKE_OUT) : path.join(base,'work/illustrations/ui');fs.mkdirSync(out,{recursive:true});
  const server=spawn(process.execPath,[path.join(base,'scripts/serve.mjs')],{cwd:base,env:{...process.env,PORT:'5182'},windowsHide:true});
  let browser;
  try {
    await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Test server exited')})]);
    browser=await chromium.launch({channel:'msedge',headless:true});
    const p=await browser.newPage();p.setDefaultTimeout(15000);
    const errors=[],missing=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)missing.push({url:r.url(),status:r.status()})});
    await p.goto('http://127.0.0.1:5182/?engine=v2');
    await p.locator('[data-start]').click();await p.locator('[data-depart]').click();
    await p.waitForSelector('.v2-shell[data-resolving="false"]');
    async function loaded() {
      return p.evaluate(async()=>{
        const urls=[...document.querySelectorAll('*')].flatMap(e=>[...getComputedStyle(e).backgroundImage.matchAll(/url\("?([^"\)]+)"?\)/g)].map(m=>m[1]));
        const results=await Promise.all([...new Set(urls)].map(src=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(true);i.onerror=()=>resolve(false);i.src=src;})));
        await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));
        return results.every(Boolean);
      });
    }
    const measurements=[];
    for(const width of [1103,704,390]) {
      await p.setViewportSize({width,height:width===390?690:850});
      const allLoaded=await loaded();if(!preview)assert.ok(allLoaded,'Background asset failed');
      measurements.push(await p.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,cards:[...document.querySelectorAll('.hand-cards .card-art')].map(e=>getComputedStyle(e).backgroundImage),objectives:[...document.querySelectorAll('.objective-landscape')].map(e=>getComputedStyle(e).backgroundImage)})));
      assert.ok(measurements.at(-1).documentWidth<=width+1,'Horizontal overflow');
      await p.screenshot({path:path.join(out,`plateau-${width}.png`)});
      if(!preview) {
        const badge=p.locator('.reward-icon').first();await badge.scrollIntoViewIfNeeded();await badge.click();await loaded();
        const tip=await p.locator('.reward-tooltip:popover-open').evaluate(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:innerWidth,height:innerHeight,illustrated:!!e.querySelector('img')}});
        assert.ok(tip.illustrated&&tip.left>=0&&tip.right<=tip.width&&tip.top>=0&&tip.bottom<=tip.height,JSON.stringify(tip));
        await p.screenshot({path:path.join(out,`recompense-${width}.png`)});
        await p.locator('.reward-tooltip:popover-open').evaluate(e=>e.hidePopover());
      }
      await p.locator('#objective-main [data-info]').click();await loaded();
      assert.equal(await p.locator('.game-dialog .detail-illustration').count(),1);
      const detail=await p.locator('.game-dialog').evaluate(e=>{
        const r=e.getBoundingClientRect(),css=getComputedStyle(e),h=e.querySelector('h2').getBoundingClientRect(),b=e.querySelector('.primary-button').getBoundingClientRect();
        return {top:r.top,bottom:r.bottom,headingTop:h.top,buttonBottom:b.bottom,innerTop:r.top+parseFloat(css.borderTopWidth)+parseFloat(css.paddingTop),innerBottom:r.bottom-parseFloat(css.borderBottomWidth)-parseFloat(css.paddingBottom),height:innerHeight};
      });
      assert.ok(detail.top>=0&&detail.bottom<=detail.height&&detail.headingTop>=detail.innerTop-1&&detail.buttonBottom<=detail.innerBottom+1,JSON.stringify(detail));
      await p.screenshot({path:path.join(out,`detail-${width}.png`)});
      await p.getByRole('button',{name:'Reprendre',exact:true}).click();
    }
    if(!preview) {
      const fixtures=await p.evaluate(async()=>{
        const {JourneySession}=await import('/src/application/v2/JourneySession.js');
        const {JOURNEY_REGIONS}=await import('/src/content/v2/journey.js');
        const {RegionBoard}=await import('/src/ui/v2/RegionBoard.js');
        const {CardChoices}=await import('/src/ui/v2/CardChoices.js');
        const {SUPPORT_POWERS}=await import('/src/content/v2/support-powers.js');
        const {recruitPool}=await import('/src/content/v2/recruits.js');
        const session=new JourneySession({seed:42,config:{handSize:17}}),state=session.getState();
        const noop=()=>{};window.artFixture={state,RegionBoard,CardChoices,JOURNEY_REGIONS,noop,SUPPORT_POWERS,recruitPool};
        return Object.keys(JOURNEY_REGIONS);
      });
      await p.setViewportSize({width:1103,height:850});
      for(const id of fixtures) {
        await p.evaluate(id=>{
          const f=window.artFixture,s=structuredClone(f.state),r=f.JOURNEY_REGIONS[id];s.region.id=id;
          s.objectives=[r.main,...r.encounters].slice(0,5).map(o=>({...structuredClone(o),attached:[],status:'active',bornTurn:1}));
          const shell=document.querySelector('.v2-shell');shell.querySelector('.board').replaceWith(f.RegionBoard(s,{evaluate:()=>false},{selected:null,onAssign:f.noop,onInspect:f.noop,onPay:f.noop,onDragPreview:()=>null,onDetails:f.noop,onGlobalDrop:f.noop}));
        },id);
        assert.ok(await loaded());await p.screenshot({path:path.join(out,`region-${id}.png`)});
      }
      for(const width of [1103,390]) {
        await p.setViewportSize({width,height:width===390?690:850});
        for(const kind of ['equipment','support','recruit']) {
          await p.evaluate(kind=>{
            const f=window.artFixture,s=f.state;
            const cards=kind==='equipment'?s.zones.hand.filter(c=>c.type==='minion').slice(0,2):kind==='support'?f.SUPPORT_POWERS.slice(0,2):f.recruitPool('salt-region',true).slice(0,2).map(c=>({...c,maxHp:c.hp}));
            const decision={title:'Illustrations · '+kind,options:cards.map(c=>({id:c.id,cardPreview:c,...(kind==='equipment'?{equipment:{domain:'travail',amount:2}}:{})}))};
            document.querySelector('#art-choices')?.remove();const d=document.createElement('dialog');d.id='art-choices';d.className='game-dialog';d.append(f.CardChoices(s,decision,f.noop));document.body.append(d);d.showModal();
          },kind);
          assert.ok(await loaded());
          const geometry=await p.locator('#art-choices').evaluate(e=>{const r=e.getBoundingClientRect();return{left:r.left,right:r.right,width:innerWidth}});
          assert.ok(geometry.left>=0&&geometry.right<=geometry.width);
          await p.screenshot({path:path.join(out,`${kind}-${width}.png`)});
          await p.locator('#art-choices').evaluate(e=>e.remove());
        }
      }
      // Contact sheets inspect every generated file, including reserve objectives.
      const catalog=JSON.parse(fs.readFileSync(path.join(base,'work/illustrations/catalog.json'),'utf8'));
      await p.setViewportSize({width:1280,height:1050});
      for(const kind of ['portrait','power','objective','item']) {
        const group=catalog.filter(c=>c.kind===kind);
        for(let start=0;start<group.length;start+=12) {
          await p.evaluate(rows=>{
            document.querySelectorAll('dialog').forEach(d=>d.remove());
            const root=document.querySelector('#app');root.className='art-contact';root.style='padding:20px;background:#e8dabb;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;color:#322314;';
            root.replaceChildren(...rows.map(c=>{const figure=document.createElement('figure');figure.style='margin:0;';const img=document.createElement('img');img.src='/public/assets/illustrations/'+c.key+'.webp';img.style='width:100%;height:260px;object-fit:cover;';const caption=document.createElement('figcaption');caption.textContent=c.name;figure.append(img,caption);return figure;}));
          },group.slice(start,start+12));
          await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
          await p.screenshot({path:path.join(out,`planche-${kind}-${start/12+1}.png`),fullPage:true});
        }
      }
      assert.deepEqual(missing,[]);
    }
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(out,preview?'preview.json':'smoke.json'),JSON.stringify({preview,measurements,errors,missing},null,2));
    console.log(JSON.stringify({preview,errors,missing:missing.length,measurements:measurements.length}));
  } finally {await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
