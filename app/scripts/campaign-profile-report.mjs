import fs from 'node:fs';
const difficulty=process.argv[2]??'normal';
if(!['normal','hard','extreme'].includes(difficulty))throw Error('Difficulté inconnue');
const dir='work/campaign-profiles-2026-10-31'+(difficulty==='normal'?'':'-'+difficulty);
const data=JSON.parse(fs.readFileSync(dir+'/results.json'));
if(data.results.length!==30)throw Error('Attendre les 30 parties avant de finaliser le rapport.');
const rows=data.results;
// The initial collector called every exhausted card a KO, including spent powers.
for(const r of rows)if('ko' in r){r.exhaustedCards=r.ko;delete r.ko;const p=`${dir}/${r.key}.json`;if(fs.existsSync(p)){const run=JSON.parse(fs.readFileSync(p));run.row.exhaustedCards=run.row.ko;delete run.row.ko;fs.writeFileSync(p,JSON.stringify(run,null,2));}}
fs.writeFileSync(dir+'/results.json',JSON.stringify(data,null,2));
const avg=xs=>xs.length?Math.round(xs.reduce((a,b)=>a+b,0)/xs.length*10)/10:null;
const profiles=['presse','prudent','opportuniste'];
const summary=profiles.map(profile=>{
 const all=rows.filter(r=>r.profile===profile),wins=all.filter(r=>r.phase==='campaign-complete'&&!r.error);
 return {profile,cases:all.length,wins:wins.length,losses:all.filter(r=>r.phase==='lost').length,errors:all.filter(r=>r.error).length,
  turnsWins:avg(wins.map(r=>r.turns)),rangeWins:wins.length?[Math.min(...wins.map(r=>r.turns)),Math.max(...wins.map(r=>r.turns))]:null,
  secondaryWins:avg(wins.map(r=>r.secondaries)),exceptionalWins:avg(wins.map(r=>r.exceptionals)),antagonistWins:avg(wins.map(r=>r.antagonists)),
  promotionsWins:avg(wins.map(r=>r.promotions)),heroAssignmentsWins:avg(wins.map(r=>r.heroAssignments)),activeWins:avg(wins.map(r=>r.actives)),
  famineCases:all.filter(r=>r.famine>0).length,famineEvents:all.reduce((n,r)=>n+r.famine,0),
  replays:all.filter(r=>r.replayIdentical).length,retries:all.filter(r=>r.retryRestored).length};
});
const losses=rows.filter(r=>r.phase==='lost').map(r=>{
 const run=JSON.parse(fs.readFileSync(`${dir}/${r.key}.json`));
 const heroId=run.save.options.heroId;
 const fatal=run.tail.flatMap(t=>t.events).filter(e=>e.type==='damage'&&e.after===0).at(-1);
 return {key:r.key,heroId,region:r.region,turn:r.turn,completed:r.completed,source:fatal?.source,reason:r.reason};
});
const cases=rows.filter(r=>r.profile==='presse').map(r=>({hero:r.heroId,seed:r.seed,banner:r.banner,profiles:Object.fromEntries(profiles.map(p=>{const x=rows.find(x=>x.profile===p&&x.heroId===r.heroId&&x.seed===r.seed);return [p,{phase:x.phase,turns:x.turns,completed:x.completed,exceptionals:x.exceptionals}];}))}));
const matched=cases.filter(c=>profiles.every(p=>c.profiles[p].phase==='campaign-complete'));
const matchedTurns=Object.fromEntries(profiles.map(p=>[p,avg(matched.map(c=>c.profiles[p].turns))]));
const chapters={};for(const row of rows)for(const c of row.chapters){chapters[c.id]??={};chapters[c.id][row.profile]??=[];chapters[c.id][row.profile].push(c.turns);}
const chapterStats=Object.fromEntries(Object.entries(chapters).map(([id,p])=>[id,Object.fromEntries(Object.entries(p).map(([profile,turns])=>[profile,{n:turns.length,mean:avg(turns)}]))]));
fs.writeFileSync(dir+'/summary.json',JSON.stringify({ruleset:data.ruleset,policy:data.policy,difficulty,summary,losses,cases,matchedCases:matched.length,matchedTurns,chapterStats},null,2));
console.log(JSON.stringify({summary,losses,matchedCases:matched.length,matchedTurns},null,2));
