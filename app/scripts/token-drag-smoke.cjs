const {chromium}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
(async()=>{const out=path.resolve(__dirname,'../work/token-drag');fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({channel:'msedge',headless:true});try{
 const p=await b.newPage({viewport:{width:1120,height:850}});p.setDefaultTimeout(10000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:5176/?engine=v2');await p.locator('[data-start]').click();await p.locator('[data-seed]').fill('42');await p.locator('[data-depart]').click();await p.waitForSelector('.v2-shell[data-resolving="false"]');
 const save=()=>p.evaluate(()=>localStorage.getItem('canaan.v2.journey-save'));
 async function lift(locator,x,y){await locator.hover({position:{x:10,y:50}});await p.waitForTimeout(160);const r=await locator.boundingBox();await p.mouse.move(r.x+r.width*.5,r.y+r.width*.45);await p.mouse.down();await p.mouse.move(x,y,{steps:12});await p.waitForSelector('.token-drag-ghost');}
 const first=p.locator('.hand-cards .bronze-token:not(.power-card)').first(), id=await first.getAttribute('data-card-id'), original=await save();
 await lift(first,450,210);assert.equal(await p.locator('#v2-card-'+id).evaluate(e=>getComputedStyle(e).visibility),'hidden');assert.equal(await save(),original);assert.equal(await first.getAttribute('draggable'),'false');
 await p.screenshot({path:path.join(out,'piece-soulevee.png')});
 await p.mouse.move(20,20);await p.mouse.up();await p.waitForTimeout(180);assert.equal(await p.locator('.token-drag-ghost').count(),0);assert.equal(await p.locator('#v2-card-'+id).evaluate(e=>getComputedStyle(e).visibility),'visible');assert.equal(await save(),original);
 await lift(p.locator('#v2-card-'+id),450,210);await p.keyboard.press('Escape');await p.mouse.up();await p.waitForTimeout(180);assert.equal(await save(),original);assert.equal(await p.locator('.token-drag-ghost').count(),0);
 await lift(p.locator('#v2-card-'+id),450,210);await p.mouse.up();await p.waitForFunction(id=>!document.querySelector('#v2-card-'+id),id);await p.waitForSelector('.v2-shell[data-resolving="false"]');assert.notEqual(await save(),original);
 // Real engine, disposable full-hand fixture for global and targeted powers.
 await p.evaluate(async()=>{
 const {createRegionEngine}=await import('/src/application/v2/createRegionEngine.js');const {RegionHand}=await import('/src/ui/v2/RegionHand.js');const {RegionBoard}=await import('/src/ui/v2/RegionBoard.js');const e=createRegionEngine({journey:true});let s=e.createRun({seed:42,config:{handSize:17}}),drag=null;
 const root=document.querySelector('#app');root.className='screen-game';
 const send=command=>{const r=e.dispatch(s,command);if(r.error)throw Error(r.error);s=r.state;render();};
 const assign=(objectiveId,cardId)=>send({type:s.zones.hand.find(c=>c.id===cardId).type==='power'?'PLAY_POWER':'ASSIGN',cardId,objectiveId});
 const render=()=>{const shell=document.createElement('div');shell.className='game-shell v2-shell';shell.innerHTML='<main class="game-layout"><div class="board-slot"></div><div class="hand-slot"></div></main>';shell.querySelector('.board-slot').append(RegionBoard(s,e,{selected:null,onAssign:()=>{},onInspect:()=>{},onPay:()=>{},onDragPreview:()=>drag,onDetails:()=>{},onGlobalDrop:id=>send({type:'PLAY_POWER',cardId:id})}));shell.querySelector('.hand-slot').append(RegionHand(s,{selected:null,onSelect:()=>{},onDrag:id=>drag=id,onPlayGlobal:id=>send({type:'PLAY_POWER',cardId:id}),onDropObjective:assign}));root.replaceChildren(shell);};
 window.dragFixture={state:()=>s,send,render};render();
 });
 const members=await p.evaluate(()=>window.dragFixture.state().zones.hand.filter(c=>c.type==='minion').map(c=>c.id));
 const main=p.locator('#objective-main');const target=await main.boundingBox();const tx=target.x+target.width/2,ty=target.y+target.height/2;
 await lift(p.locator('#v2-card-'+members[0]),tx,ty);await p.mouse.up();assert.equal(await p.evaluate(()=>window.dragFixture.state().objectives.find(o=>o.id==='main').attached.length),1);
 const boost=await p.evaluate(()=>window.dragFixture.state().zones.hand.find(c=>c.type==='power'&&c.effects[0].type==='boost').id);
 const commandBefore=await p.evaluate(()=>window.dragFixture.state().resources.command);await lift(p.locator('#v2-card-'+boost),tx,ty);await p.mouse.up();assert.equal(await p.locator('#v2-card-'+boost).count(),0);assert.ok(await p.evaluate(()=>window.dragFixture.state().resources.command)<commandBefore);
 const global=await p.evaluate(()=>window.dragFixture.state().zones.hand.find(c=>c.type==='power'&&c.effects[0].type==='draw').id);
 await lift(p.locator('#v2-card-'+global),tx,ty);await p.mouse.up();assert.equal(await p.locator('#v2-card-'+global).count(),0);
 const touchContext=await b.newContext({viewport:{width:390,height:690},hasTouch:true,isMobile:true});
 const touch=await touchContext.newPage();touch.on('pageerror',e=>errors.push(e.message));await touch.goto('http://127.0.0.1:5176/?engine=v2');await touch.locator('[data-start]').tap();await touch.locator('[data-seed]').fill('42');await touch.locator('[data-depart]').tap();await touch.waitForSelector('.v2-shell[data-resolving="false"]');
 const cdp=await touchContext.newCDPSession(touch);
 const member=touch.locator('.hand-cards .bronze-token:not(.power-card)').first();await member.scrollIntoViewIfNeeded();const touchId=await member.getAttribute('data-card-id');let r=await member.boundingBox();const origin={x:r.x+r.width/2,y:r.y+r.width*.45};const beforeTouch=await touch.evaluate(()=>localStorage.getItem('canaan.v2.journey-save'));
 async function touchLift(){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[origin]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:origin.x,y:origin.y-24}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:190,y:140}]});await touch.waitForSelector('.token-drag-ghost');}
 await touchLift();assert.equal(await touch.locator('#v2-card-'+touchId).evaluate(e=>getComputedStyle(e).visibility),'hidden');await touch.screenshot({path:path.join(out,'piece-tactile.png')});await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await touch.waitForTimeout(180);assert.equal(await touch.locator('.token-drag-ghost').count(),0);assert.equal(await touch.evaluate(()=>localStorage.getItem('canaan.v2.journey-save')),beforeTouch);
 await touchLift();await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touch.waitForFunction(id=>!document.querySelector('#v2-card-'+id),touchId,{timeout:3000});await touch.waitForSelector('.v2-shell[data-resolving="false"]');
 // A horizontal touch swipe must still scroll the hand, never lift a piece.
 await touch.evaluate(()=>document.querySelector('.hand-cards').scrollLeft=0);r=await touch.locator('.hand-cards .bronze-token').first().boundingBox();const swipeY=r.y+45;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:130,y:swipeY}]});for(const x of [110,85,55])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:swipeY}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touch.waitForTimeout(120);assert.equal(await touch.locator('.token-drag-ghost').count(),0);assert.ok(await touch.locator('.hand-cards').evaluate(e=>e.scrollLeft)>0);
 await touchContext.close();
 await p.emulateMedia({reducedMotion:'reduce'});const reduced=p.locator('.hand-cards .bronze-token:not(.power-card)').first();await lift(reduced,tx,ty);assert.ok(await p.locator('.token-drag-ghost').evaluate(e=>e.style.transform.includes('rotate(0deg)')));await p.keyboard.press('Escape');await p.mouse.up();assert.equal(await p.locator('.token-drag-ghost').count(),0);
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'smoke.json'),JSON.stringify({cancelOutside:true,cancelEscape:true,sourceHidden:true,nativeDragDisabled:true,assignment:true,targetedPower:true,globalPower:true,touchAssignment:true,touchCancel:true,horizontalSwipe:true,reducedMotion:true,errors},null,2));console.log('Souris, tactile, annulations, pouvoirs et réduction des animations : OK.');
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});



