import fs from 'node:fs';
const levels=['normal','hard','extreme'],profiles=['presse','prudent','opportuniste'];
const late=['meren-archives','remat-crossing','canaan-lands','canaan-liberation'];
const avg=xs=>xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length*10)/10:null;
const comparisons=[],pairs=[],losses=[];
for(const difficulty of levels){
 const suffix=difficulty==='normal'?'':'-'+difficulty;
 const previous=JSON.parse(fs.readFileSync('work/campaign-profiles-2026-10-31'+suffix+'/results.json')).results;
 const dir='work/campaign-escalation-2026-10-31'+suffix;
 const current=JSON.parse(fs.readFileSync(dir+'/results.json')).results;
 if(current.length!==30)throw Error('Matrice incomplète : '+difficulty);
 for(const profile of profiles){
  const before=previous.filter(r=>r.profile===profile),after=current.filter(r=>r.profile===profile);
  const common=after.filter(r=>r.phase==='campaign-complete'&&!r.error&&before.find(b=>b.key===r.key)?.phase==='campaign-complete');
  const chapterPairs=late.map(id=>({id,n:common.length,before:avg(common.map(r=>before.find(b=>b.key===r.key).chapters.find(c=>c.id===id).turns)),after:avg(common.map(r=>r.chapters.find(c=>c.id===id).turns))}));
  comparisons.push({difficulty,profile,beforeWins:before.filter(r=>r.phase==='campaign-complete').length,afterWins:after.filter(r=>r.phase==='campaign-complete'&&!r.error).length,
   errors:after.filter(r=>r.error).length,replays:after.filter(r=>r.replayIdentical).length,retries:after.filter(r=>r.retryRestored).length,famine:after.reduce((n,r)=>n+r.famine,0),
   commonWins:common.length,beforeTurns:avg(common.map(r=>before.find(b=>b.key===r.key).turns)),afterTurns:avg(common.map(r=>r.turns)),chapterPairs});
 }
 for(const r of current){
  const before=previous.find(b=>b.key===r.key);
  pairs.push({difficulty,key:r.key,beforePhase:before.phase,afterPhase:r.phase,beforeCompleted:before.completed,afterCompleted:r.completed,beforeTurns:before.turns,afterTurns:r.turns});
  if(r.phase==='lost'){
   const run=JSON.parse(fs.readFileSync(`${dir}/${r.key}.json`));
   losses.push({difficulty,key:r.key,region:r.region,turn:r.turn,reason:r.reason,completed:r.completed,source:run.tail.flatMap(t=>t.events).filter(e=>e.type==='damage'&&e.after===0).at(-1)?.source});
  }
 }
}
fs.writeFileSync('work/campaign-escalation-2026-10-31-comparison.json',JSON.stringify({ruleset:'campaign.7-escalation-dev',policy:'campaign-playtest.1',comparisons,pairs,losses},null,2));
console.log(JSON.stringify({comparisons,changedOutcomes:pairs.filter(p=>p.beforePhase!==p.afterPhase),losses},null,2));
