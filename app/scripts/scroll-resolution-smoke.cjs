const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 const page=await browser.newPage({viewport:{width:1053,height:884}});
 await page.goto('http://127.0.0.1:5176/?engine=v2');
 for(const reduced of [false,true]) {
  await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
  const result=await page.evaluate(async(reduced)=>{
   const {JourneySession}=await import('/src/application/v2/JourneySession.js');
   const {RegionBoard}=await import('/src/ui/v2/RegionBoard.js');
   const {RegionEffects}=await import('/src/ui/v2/RegionEffects.js');
   const session=new JourneySession({seed:42}),s=session.getState();
   document.querySelector('#app').innerHTML='<div class="v2-shell"></div>';
   const root=document.querySelector('.v2-shell');
   root.append(RegionBoard(s,session.engine,{selected:null,onAssign:()=>{},onInspect:()=>{},onPay:()=>{},onDragPreview:()=>null,onDetails:()=>{}}));
   await document.fonts.ready;
   const node=document.querySelector('#objective-granary');
   const before=node.getBoundingClientRect().toJSON();let committed=false;
   const effect=new RegionEffects(root,()=>{});
   let cleanAtCommit=false;
   const promise=effect.present({event:{type:'objective-replaced',previousId:'granary',objectiveId:null},before:s,commit:()=>{committed=true;cleanAtCommit=!document.querySelector('.objective-closing-roller');},signal:new AbortController().signal,isSkipping:()=>false,getSpeed:()=>1,wait:ms=>new Promise(r=>setTimeout(r,ms))});
   await new Promise(r=>setTimeout(r,100));
   const rollers=[...document.querySelectorAll('.objective-closing-roller')];
   const valid=rollers.length===(reduced?0:2)&&rollers.every(n=>getComputedStyle(n).backgroundImage.includes('parchment-scroll'));
   const stable=JSON.stringify(node.getBoundingClientRect().toJSON())===JSON.stringify(before);
   await promise;
   const clean=!document.querySelector('.objective-closing-roller')&&node.getAnimations().length===0;
   const {rollObjective}=await import('/src/ui/v2/RollObjective.js');
   const openingCleanup=[];rollObjective(node,{getSpeed:()=>1,isSkipping:()=>false},openingCleanup,{opening:true});
   const openingRollers=[...document.querySelectorAll('.objective-opening-roller')];
   const opening=reduced ? openingRollers.length===0 : openingRollers.length===2&&openingRollers.every(r=>r.getAnimations()[0].effect.getKeyframes()[1].transform.replace('0px','0')==='translateX(0)');
   const revealed=node.getAnimations()[0].effect.getKeyframes().at(-1);
   const opensOutward=reduced?revealed.opacity==='1':revealed.clipPath==='inset(-24px -12px)';
   openingCleanup.forEach(fn=>fn());
   return {valid,stable,committed,cleanAtCommit,clean,opening,opensOutward,openingClean:!document.querySelector('.objective-opening-roller')};
  },reduced);
  assert.deepEqual(result,{valid:true,stable:true,committed:true,cleanAtCommit:true,clean:true,opening:true,opensOutward:true,openingClean:true});
 }
 console.log('Repli des rouleaux, emplacement stable, remplacement et mouvement réduit : OK.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});

