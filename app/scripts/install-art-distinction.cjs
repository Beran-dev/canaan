const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');const {createHash}=require('node:crypto');const sharp=require('sharp');
(async()=>{
 const base=path.resolve(__dirname,'..'),work=path.join(base,'work/art-distinction-2026-10-26'),dir=path.join(base,'public/assets/illustrations');
 const plan=JSON.parse(fs.readFileSync(path.join(work,'plan.json'),'utf8'));
 const baseline=JSON.parse(fs.readFileSync(path.join(work,'baseline.json'),'utf8'));
 const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
 const accepted=[];
 for(const c of plan){assert.ok(fs.existsSync(path.join(work,'generated',c.key+'.png')),c.key);assert.ok(fs.existsSync(path.join(work,'generated',c.key+'.json')),c.key);}
 for(const c of plan){
  const file=path.join(work,'generated',c.key+'.png'),record=JSON.parse(fs.readFileSync(path.join(work,'generated',c.key+'.json'),'utf8').replace(/^\uFEFF/,''));
  const target=path.join(dir,c.key+'.webp');
  assert.equal(hash(target),baseline[c.key],'Current illustration changed since snapshot: '+c.key);
  await sharp(file).resize({width:c.kind==='objective'?960:512,withoutEnlargement:true}).webp({quality:86,effort:5}).toFile(target);
  fs.copyFileSync(file,path.join(base,'work/illustrations/originals',c.key+'.png'));
  fs.appendFileSync(path.join(base,'work/illustrations/generated.jsonl'),JSON.stringify(record)+'\n');
  accepted.push({...record,file:'app/public/assets/illustrations/'+c.key+'.webp',beforeSha256:baseline[c.key],sha256:hash(target),bytes:fs.statSync(target).size});
 }
 const changed=new Set(plan.map(c=>c.key));
 for(const [key,before] of Object.entries(baseline))assert.equal(hash(path.join(dir,key+'.webp'))===before,!changed.has(key),key);
 const report={date:'2026-10-26',tool:'image_gen.imagegen built-in',count:accepted.length,unchanged:Object.keys(baseline).length-accepted.length,entries:accepted};
 fs.writeFileSync(path.join(base,'../design/art-direction/distinction-illustrations-2026-10-26.json'),JSON.stringify(report,null,2));
 fs.writeFileSync(path.join(work,'installation.json'),JSON.stringify({count:accepted.length,unchanged:report.unchanged,selectedChanged:true,othersUnchanged:true,bytes:fs.readdirSync(dir).filter(n=>n.endsWith('.webp')).reduce((n,f)=>n+fs.statSync(path.join(dir,f)).size,0)},null,2));
 console.log(JSON.stringify({count:accepted.length,unchanged:report.unchanged}));
})().catch(e=>{console.error(e);process.exitCode=1});
