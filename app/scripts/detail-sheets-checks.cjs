const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
exports.checkDetails=async function(page,out,{resize=async width=>page.setViewportSize({width,height:width===390?690:850})}={}) {
  const totals={cards:0,objectives:0,equipment:0};await fs.mkdir(out,{recursive:true});
  for(const width of [1140,825,390]) {
    await resize(width);
    const result=await page.evaluate(async()=>{
      const {CardDetails,ObjectiveDetails}=await import('/src/ui/v2/DetailSheets.js');
      const {Dialog}=await import('/src/ui/components/Dialog.js');
      const {JourneySession}=await import('/src/application/v2/JourneySession.js');
      const {saltRegion}=await import('/src/content/v2/salt-region.js');
      const {JOURNEY_REGIONS}=await import('/src/content/v2/journey.js');
      const {recruitPool}=await import('/src/content/v2/recruits.js');
      const {SUPPORT_POWERS}=await import('/src/content/v2/support-powers.js');
      const {cardNarrative,equipmentNarrative,NARRATIVE}=await import('/src/content/v2/narrative.js');
      const {cardName,cardRole,objectiveName,equipmentLabel}=await import('/src/content/v2/named-content.js');
      const {objectivePreviewContent}=await import('/src/ui/v2/ObjectivePreview.js');
      const state=new JourneySession({seed:42}).getState(),initial=JSON.stringify(state),dialog=new Dialog(),issues=[];
      const cards=[...saltRegion.cards,...Object.keys(JOURNEY_REGIONS).flatMap(id=>recruitPool(id,true)),...SUPPORT_POWERS].map(c=>({...c,maxHp:c.hp}));
      for(const domain of ['guerre','science','travail'])cards.push({...cards[0],equipment:{domain,amount:2}});
      let cardCount=0,objectiveCount=0,equipment=0;
      const validate=(sheet,label)=>{
        const dlg=dialog.element,rect=dlg.getBoundingClientRect(),head=sheet.querySelector('h2'),button=sheet.querySelector('button'),body=sheet.querySelector('.detail-sheet-body');
        if(rect.left<0||rect.right>innerWidth+1||rect.top<0||rect.bottom>innerHeight+1)issues.push(label+': dialog outside viewport');
        for(const [name,el]of [['title',head],['close',button]]){const r=el.getBoundingClientRect();if(r.left<rect.left+8||r.right>rect.right-8||r.top<rect.top+8||r.bottom>rect.bottom-8)issues.push(label+': '+name+' outside paper');}
        if(body.scrollWidth>body.clientWidth+1)issues.push(label+': horizontal text overflow');
        const top=head.getBoundingClientRect().top,bottom=button.getBoundingClientRect().top;body.scrollTop=body.scrollHeight;
        if(head.getBoundingClientRect().top!==top||button.getBoundingClientRect().top!==bottom)issues.push(label+': heading or close moves with text');
        button.click();if(dialog.element.open)issues.push(label+': cannot close');
      };
      for(const card of cards){const before=JSON.stringify(card),sheet=CardDetails(state,card,()=>dialog.close());dialog.open('card-'+card.id,sheet);if(sheet.querySelector('h2').textContent!==cardName(card))issues.push(card.id+': name');if(cardRole(card)&&sheet.querySelector('.detail-card-role').textContent!==cardRole(card))issues.push(card.id+': role');if(sheet.querySelector('.detail-flavor').textContent!==cardNarrative(card))issues.push(card.id+': story');if(card.equipment){equipment++;if(sheet.querySelector('.equipment-flavor').textContent!==equipmentNarrative(card.equipment)||sheet.querySelector('.detail-equipment h3').textContent!==equipmentLabel(card.equipment))issues.push(card.id+': equipment');}validate(sheet,card.id);if(JSON.stringify(card)!==before)issues.push(card.id+': card mutated');cardCount++;}
      for(const [regionId,def]of Object.entries(JOURNEY_REGIONS)){const s=structuredClone(state);s.region.id=regionId;s.region.name=def.name;for(const obj of [def.main,...def.encounters]){const objective={...structuredClone(obj),attached:[],status:'active',bornTurn:1,holdCount:0},before=JSON.stringify(objective),sheet=ObjectiveDetails(s,objective,()=>dialog.close());dialog.open(regionId+obj.id,sheet);if(sheet.querySelector('h2').textContent!==objectiveName(regionId,objective))issues.push(regionId+obj.id+': title');if(sheet.querySelector('.detail-flavor').textContent!==NARRATIVE[`objective:${regionId}:${obj.id}`]?.text)issues.push(regionId+obj.id+': story');const info=objectivePreviewContent(s,objective);if(!sheet.textContent.includes(info.condition))issues.push(regionId+obj.id+': condition parity');validate(sheet,regionId+':'+obj.id);if(JSON.stringify(objective)!==before)issues.push(regionId+obj.id+': objective mutated');objectiveCount++;}}
      if(JSON.stringify(state)!==initial)issues.push('state mutated');
      window.detailReview={dialog,state,cards,CardDetails,ObjectiveDetails,JOURNEY_REGIONS};
      return{issues,cards:cardCount,objectives:objectiveCount,equipment};
    });
    assert.deepEqual(result.issues,[],'width '+width);for(const k of Object.keys(totals))totals[k]+=result[k];
    for(const kind of ['member','power','objective']) {
      await page.evaluate(kind=>{const x=window.detailReview;const sheet=kind==='objective'?x.ObjectiveDetails(x.state,{...structuredClone(x.JOURNEY_REGIONS['salt-region'].encounters.find(o=>o.id==='passage')),attached:[],status:'active',bornTurn:1},()=>x.dialog.close()):x.CardDetails(x.state,kind==='member'?x.cards.at(-1):x.cards.find(c=>c.id==='p3'),()=>x.dialog.close());x.dialog.open('screenshot-'+kind,sheet);},kind);
      await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.game-dialog[open] img')].map(i=>i.decode()));});
      await page.screenshot({path:path.join(out,kind+'-'+width+'.png')});
      await page.locator('.game-dialog[open] .primary-button').click();
    }
    await page.evaluate(()=>{window.detailReview.dialog.destroy();delete window.detailReview;});
  }
  await fs.writeFile(path.join(out,'details.json'),JSON.stringify({...totals,widths:[1140,825,390],mobileHeight:690},null,2));return totals;
};
