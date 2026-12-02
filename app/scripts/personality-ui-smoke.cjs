const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.CANAAN_PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),out=path.join(root,'work/region-personalities-2026-10-29/ui');fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.ogg':'audio/ogg','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+(decodeURIComponent(new URL(req.url,'http://localhost').pathname)==='/'?'/index.html':decodeURIComponent(new URL(req.url,'http://localhost').pathname)));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}fs.readFile(file,(err,data)=>{if(err){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'}).end(data);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{
 browser=await chromium.launch({channel:'msedge',headless:true});const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
 const url=`http://127.0.0.1:${server.address().port}/?engine=v2`;await p.goto(url);await p.locator('[data-start]').click();await p.locator('[data-seed]').fill('42');await p.locator('[data-depart]').click();await p.locator('[data-prologue-start]').click();await p.locator('.v2-shell[data-resolving="false"]').waitFor();
 // Real application assignment through both supported gestures, on an isolated origin.
 const member=await p.locator('.hand-card:not(.power-card)').first().getAttribute('data-card-id');
 await p.locator(`[data-card-id="${member}"]`).click();await p.locator('[data-objective="main"]').click();await p.locator('.v2-shell[data-resolving="false"]').waitFor();assert.equal(await p.locator(`#objective-main [data-member-id="${member}"]`).count(),1);
 const draggable=p.locator('.hand-card:not(.power-card)').first(),from=await draggable.boundingBox(),to=await p.locator('#objective-main').boundingBox(),dragId=await draggable.getAttribute('data-card-id');
 await p.mouse.move(from.x+from.width/2,from.y+from.height/2);await p.mouse.down();await p.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:18});await p.mouse.up();await p.locator('.v2-shell[data-resolving="false"]').waitFor();assert.equal(await p.locator(`#objective-main [data-member-id="${dragId}"]`).count(),1);
 const saved=await p.evaluate(()=>localStorage.getItem('canaan.v2.journey-save'));await p.reload();await p.locator('[data-resume]').click();await p.locator('.v2-shell[data-resolving="false"]').waitFor();assert.equal(await p.evaluate(()=>localStorage.getItem('canaan.v2.journey-save')),saved);
 // Render all authored regions through the actual board and detail components.
 const results=[];
 for(const width of [1140,825,390]){await p.setViewportSize({width,height:width===390?690:850});for(const id of ['marsh','oasis','ruins']){
 const result=await p.evaluate(async id=>{
  const {createRegionEngine}=await import('/src/application/v2/createRegionEngine.js'),{JOURNEY_REGIONS}=await import('/src/content/v2/journey.js'),{RegionBoard}=await import('/src/ui/v2/RegionBoard.js'),{ObjectiveDetails}=await import('/src/ui/v2/DetailSheets.js');
  const e=createRegionEngine({journey:true}),s=e.createRun({seed:42}),r=structuredClone(JOURNEY_REGIONS[id]);s.region.id=id;s.region.preparations=['ouvrage'];s.objectives=[r.main,...r.encounters.slice(0,4)].map(o=>({...o,status:'active',attached:[],bornTurn:0}));const before=JSON.stringify(s);const {V2App}=await import('/src/ui/v2/V2App.js');
  if(!window.testView){const root=document.createElement('div');root.id='app';document.querySelector('#app').replaceWith(root);window.testView=new V2App(root);}
  window.testView.screen='game';window.testView.display=s;window.testView.render(s);const host=document.querySelector('.v2-shell');
  window.testState=s;window.testDetails=()=>window.testView.dialog.open('regional-detail',ObjectiveDetails(s,s.objectives[0],()=>window.testView.dialog.close()));
  return {id,benefit:r.main.personality.benefit,same:before===JSON.stringify(s),count:host.querySelectorAll('.objective').length,exceptionals:host.querySelectorAll('.is-exceptional').length,text:host.querySelector('.main-pressure-label').textContent,scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth};
 },id);assert(result.same);assert.equal(result.count,5);assert.equal(result.exceptionals,1);assert(result.scrollWidth<=width+1,`${width} ${id} overflow`);results.push({width,...result});await p.mouse.move(0,0);await p.evaluate(()=>{document.activeElement?.blur();for(const el of document.querySelectorAll(':popover-open'))el.hidePopover();});await p.screenshot({path:path.join(out,`${id}-${width}.png`)});
 await p.evaluate(()=>window.testDetails());assert(await p.locator('.detail-information').allTextContents().then(a=>a.join(' ').includes(result.benefit)));await p.screenshot({path:path.join(out,`${id}-detail-${width}.png`)});await p.locator('.game-dialog footer button').click();
 }}
 // Execute real event traces through the ordinary presentation controller.
 const dynamic=[];
 for(const width of [1140,825,390])for(const scenario of ['wave']){
  await p.setViewportSize({width,height:width===390?690:850});await p.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'});
  const expected=await p.evaluate(async scenario=>{
   const {createRegionEngine}=await import('/src/application/v2/createRegionEngine.js'),{JOURNEY_REGIONS}=await import('/src/content/v2/journey.js'),{moveCard}=await import('/src/domain/v2/zones.js');
   const id=scenario==='wave'?'highlands':'pass',e=createRegionEngine({journey:true}),s=e.createRun({seed:42,config:{handSize:17}}),r=structuredClone(JOURNEY_REGIONS[id]);
   Object.assign(s.region,{id,preparations:[],remaining:r.encounters.slice(4),pressure:[]});s.objectives=[r.main,...r.encounters.slice(0,4)].map(o=>({...o,status:'active',attached:[],bornTurn:0}));s.objectives[0].condition.amount=999;
   if(scenario==='wave'){s.turn=2;for(const c of ['m6','m10'])moveCard(s,c,{objectiveId:'main'});s.objectives[0].attached.find(c=>c.id==='m6').hp=1;}
   else for(const c of ['m3','m2','m4','m9','m10','m11'])moveCard(s,c,{objectiveId:'exceptional'});
   let current=s;const a=window.testView; a.cancel();a.screen='game';a.display=s;a.busy=false;a.saveStore={write:()=>true};a.session={engine:e,options:{seed:42,difficulty:'normal',banner:'builders'},getState:()=>structuredClone(current),exportSave:()=>({}),send:c=>{const result=e.dispatch(current,c);if(!result.error)current=result.state;return result;}};a.render(s);window.traceEvents=[];const original=a.session.send;a.session.send=c=>{const r=original(c);window.traceEvents.push(...r.events.map(e=>({type:e.type,source:e.source,cardId:e.cardId})));return r;};a.send({type:'END_TURN'});return true;
  },scenario);assert(expected);await p.waitForFunction(()=>!window.testView.busy,{},{timeout:60000});
  const result=await p.evaluate(scenario=>{const s=window.testView.session.getState(),events=window.traceEvents;return {scenario,phase:s.phase,decision:!!s.decision,types:events.map(e=>e.type),damage:events.filter(e=>e.type==='damage'),prepared:s.region.preparations};},scenario);
  if(scenario==='wave'){assert.equal(result.damage.length,1);assert.equal(result.damage[0].source,'main-wave');assert.equal(result.damage[0].cardId,'m10');}
  else {assert(result.decision);await p.evaluate(()=>{const a=window.testView,s=a.session.getState();a.send({type:'CHOOSE_DECISION',decisionId:s.decision.id,optionId:s.decision.options[0].id});});await p.waitForFunction(()=>!window.testView.busy);await p.evaluate(()=>{const a=window.testView,s=a.session.getState();a.send({type:'SKIP_REWARD',decisionId:s.decision.id});});await p.waitForFunction(()=>!window.testView.busy);}
  await p.screenshot({path:path.join(out,'trace-'+scenario+'-'+width+'.png')});dynamic.push({width,...result});
 }
 const decisions=JSON.parse(fs.readFileSync(path.join(root,'work/region-personalities-2026-10-29/pending-decisions-journey11.json'))).decisions;
 const decisionViews=[];
 for(const width of [1140,825,390])for(const d of decisions.filter(d=>['oasis','ruins'].includes(d.region))){
  await p.setViewportSize({width,height:width===390?690:850});
  await p.evaluate(async save=>{const {JourneySession}=await import('/src/application/v2/JourneySession.js');const a=window.testView;a.cancel();a.session=new JourneySession();a.session.restore(save);a.display=a.session.getState();a.busy=false;a.screen='game';a.reviewingDecision=false;a.render(a.display);a.showDecision(a.display);},d.save);
  assert(await p.locator('.card-choice').count()>0);await p.screenshot({path:path.join(out,'decision-'+d.region+'-'+width+'.png')});decisionViews.push({width,region:d.region,kind:d.kind});
 }
 const fixture=JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/v2-objectives-journeys.json')))[0];
 await p.evaluate(save=>localStorage.setItem('canaan.v2.journey-save',JSON.stringify(save)),fixture.save);await p.reload();
 // A completed save remains intact even when it is no longer offered as a resume.
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('canaan.v2.journey-save')).rulesetId),'canaan.v2.journey.11');
 await p.emulateMedia({reducedMotion:'reduce'});await p.reload();
 await p.evaluate(async save=>{const {JourneySession}=await import('/src/application/v2/JourneySession.js'),{V2App}=await import('/src/ui/v2/V2App.js');const a=new V2App(document.querySelector('#app'));a.session=new JourneySession();const state=a.session.restore(save);a.screen='game';a.display=state;a.render(state);},fixture.save);
 assert(await p.locator('.journey-story').count());await p.screenshot({path:path.join(out,'end-reduced-motion.png')});assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({isolatedOrigin:true,clickAssignment:true,pointerDrag:true,resumeUnchanged:true,terminalSavePreserved:true,finalScreenRendered:true,reducedMotionLoaded:true,views:results,decisionViews,dynamic,errors},null,2));console.log('9 regional board/detail views, pending decisions, frost traces, click/drag/resume/end: OK');
 }finally{await browser?.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1});
