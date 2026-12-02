const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
exports.checkProductionMap=async(p,out,{resize=async width=>p.setViewportSize({width,height:width===390?690:850})}={})=>{
fs.mkdirSync(out,{recursive:true});
 let checked=0;const results=[];
 for(const width of [1140,825,390]){
  await resize(width);
  for(const id of ['salt-region','marsh','pass','oasis','ruins','highlands','canaan']){
   const before=await p.evaluate(async id=>{
    const {RouteScreen}=await import('/src/ui/v2/JourneyScreens.js'),{JourneySession}=await import('/src/application/v2/JourneySession.js'),{ROUTE_NODES}=await import('/src/content/v2/journey.js');
    const byId=new Map(ROUTE_NODES.map(n=>[n.id,n]));function find(current,route=[]){const next=[...route,current];if(current===id)return next;for(const candidate of byId.get(current).next){const found=find(candidate,next);if(found)return found;}};
    const s=new JourneySession({seed:42}).getState();s.region.id=id;s.region.index=byId.get(id).depth+1;s.journey.path=find('salt-region');
    const original=JSON.stringify(s);window.chosenRegion=null;const root=document.querySelector('#app');root.className='screen-menu';root.replaceChildren(RouteScreen(s,{choosing:byId.get(id).next.length>0,onChoose:id=>window.chosenRegion=id,onBack:()=>{},onSettings:()=>{}}));
    await document.fonts.ready;const image=new Image();image.src=document.querySelector('.geographic-route-map image').href.baseVal;await image.decode();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const labels=[...document.querySelectorAll('.geography-name')];const labelsInside=labels.every(t=>{const b=t.getBBox();return b.x>=40&&b.x+b.width<=1360&&b.y>=150&&b.y+b.height<=800;});
    return{unchanged:JSON.stringify(s)===original,labels:labels.map(t=>t.textContent),labelsInside,roads:document.querySelectorAll('.geography-road').length,current:document.querySelector('.geography-node.current')?.dataset.region,hasExpectedAsset:image.src.includes('journey-terrain-painted-v1.webp'),width:image.naturalWidth,height:image.naturalHeight,documentFits:document.documentElement.scrollWidth<=innerWidth+1,scrollWidth:document.querySelector('.geography-viewport').scrollWidth,viewportWidth:document.querySelector('.geography-viewport').clientWidth,expectedNext:byId.get(id).next[0]};
   },id);
   assert.ok(before.unchanged);assert.equal(before.labels.length,7);assert.ok(before.labelsInside);assert.equal(before.roads,9);assert.equal(before.current,id);assert.ok(before.hasExpectedAsset&&before.width===1787&&before.height===880);assert.ok(before.documentFits);
   if(id==='salt-region'||id==='highlands') { await p.screenshot({path:path.join(out,`${id}-${width}.png`),fullPage:true});await p.locator('.route-parchment').screenshot({path:path.join(out,`parchment-${id}-${width}.png`)}); }
   if(before.expectedNext){await p.locator('[data-choose]').first().click();assert.equal(await p.evaluate(()=>window.chosenRegion),before.expectedNext);}
   results.push({id,width,current:id,labelsInside:true,documentFits:true});checked++;
  }
 }

fs.writeFileSync(path.join(out,'map-checks.json'),JSON.stringify({checked,widths:[1140,825,390],results},null,2));return{checked,results};
};
