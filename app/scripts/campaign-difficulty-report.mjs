import fs from 'node:fs';
const root='work/campaign-profiles-2026-10-31';
const levels=['normal','hard','extreme'],profiles=['presse','prudent','opportuniste'];
const avg=xs=>xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length*10)/10:null;
const datasets=levels.map(difficulty=>{
 const dir=root+(difficulty==='normal'?'':'-'+difficulty),data=JSON.parse(fs.readFileSync(dir+'/results.json'));
 if(data.results.length!==30)throw Error('Matrice incomplète : '+difficulty);
 return {difficulty,dir,...data};
});
const summary=datasets.flatMap(data=>profiles.map(profile=>{
 const rows=data.results.filter(r=>r.profile===profile),wins=rows.filter(r=>r.phase==='campaign-complete'&&!r.error),losses=rows.filter(r=>r.phase==='lost'&&!r.error);
 return {difficulty:data.difficulty,profile,cases:rows.length,wins:wins.length,losses:losses.length,errors:rows.filter(r=>r.error).length,
 turnsWins:avg(wins.map(r=>r.turns)),completedMean:avg(rows.map(r=>r.completed)),
 famineCases:rows.filter(r=>r.famine>0).length,famineEvents:rows.reduce((a,r)=>a+r.famine,0),
 replays:rows.filter(r=>r.replayIdentical).length,retries:rows.filter(r=>r.retryRestored).length,
 reasons:Object.fromEntries([...new Set(losses.map(r=>r.reason))].map(k=>[k,losses.filter(r=>r.reason===k).length])),
 failureRegions:Object.fromEntries([...new Set(losses.map(r=>r.region))].map(k=>[k,losses.filter(r=>r.region===k).length]))};
}));
const same=profiles.map(profile=>{
 const rows=datasets.map(d=>d.results.filter(r=>r.profile===profile));
 const common=rows[0].filter(r=>rows.every(rs=>rs.some(x=>x.key===r.key&&x.phase==='campaign-complete'&&!x.error)));
 return {profile,commonWins:common.length,turns:Object.fromEntries(datasets.map((d,i)=>[d.difficulty,avg(common.map(r=>rows[i].find(x=>x.key===r.key).turns))]))};
});
const reversals=[];
for(let i=0;i<datasets.length-1;i++)for(const a of datasets[i].results){const b=datasets[i+1].results.find(r=>r.key===a.key);if(a.phase==='lost'&&b.phase==='campaign-complete')reversals.push({key:a.key,from:datasets[i].difficulty,to:datasets[i+1].difficulty});}
const losses=datasets.flatMap(d=>d.results.filter(r=>r.phase==='lost').map(r=>{
 const run=JSON.parse(fs.readFileSync(`${d.dir}/${r.key}.json`));
 const fatal=run.tail.flatMap(t=>t.events).filter(e=>e.type==='damage'&&e.after===0).at(-1);
 return {difficulty:d.difficulty,key:r.key,profile:r.profile,hero:r.heroId,region:r.region,turn:r.turn,completed:r.completed,reason:r.reason,source:fatal?.source};
}));
const data={ruleset:datasets[0].ruleset,policy:datasets[0].policy,summary,same,reversals,losses};
fs.writeFileSync(root+'-difficulties-summary.json',JSON.stringify(data,null,2));
console.log(JSON.stringify(data,null,2));
