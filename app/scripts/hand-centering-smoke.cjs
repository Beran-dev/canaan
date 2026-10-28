const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const p=await browser.newPage();
 for(const width of [1053,390]) for(const count of [1,3,17]) {
  await p.setViewportSize({width,height:884});await p.goto('http://127.0.0.1:5176/?engine=v2');
  const r=await p.evaluate(async({count})=>{
   const {JourneySession}=await import('/src/application/v2/JourneySession.js');
   const {RegionHand}=await import('/src/ui/v2/RegionHand.js');
   const s=new JourneySession({seed:42,config:{handSize:17}}).getState();s.zones.hand=s.zones.hand.slice(0,count);
   document.querySelector('#app').innerHTML='<div class="v2-shell" style="width:100%"></div>';
   document.querySelector('.v2-shell').append(RegionHand(s,{selected:null,onSelect:()=>{},onDrag:()=>{},onPlayGlobal:()=>{},onDropObjective:()=>{}}));
   await document.fonts.ready;await new Promise(r=>requestAnimationFrame(r));
   const row=document.querySelector('.hand-cards'),first=row.firstElementChild.getBoundingClientRect(),last=row.lastElementChild.getBoundingClientRect(),box=row.getBoundingClientRect();
   return {overflow:row.scrollWidth>row.clientWidth+2,centerError:Math.abs((first.left+last.right)/2-(box.left+box.right)/2),firstAccessible:first.left>=box.left-1};
  },{count});
  if(!r.overflow)assert.ok(r.centerError<3,JSON.stringify({width,count,...r}));
  assert.ok(r.firstAccessible,JSON.stringify({width,count,...r}));
 }
 console.log('Main courte centree, premiere carte accessible en debordement : OK (bureau/mobile).');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
