const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
(async () => {
  const base = path.resolve(__dirname, '..');
  const catalog = JSON.parse(fs.readFileSync(path.join(base, 'work/illustrations/catalog.json'), 'utf8'));
  const dir = path.join(base, 'public/assets/illustrations');
  const originals = path.join(base, 'work/illustrations/originals');
  fs.mkdirSync(originals, {recursive:true});
  const pending = process.argv.includes('--pending');
  let processed=0;
  for (const c of catalog.filter(c=>!pending||fs.existsSync(path.join(dir,c.key+'.png')))) {
    const source = path.join(dir, c.key + '.png');
    const saved = path.join(originals, c.key + '.png');
    const input = fs.existsSync(source) ? source : saved;
    const target = path.join(dir, c.key + '.webp');
    await sharp(input).resize({width:c.kind === 'objective' ? 960 : 512, withoutEnlargement:true}).webp({quality:86, effort:5}).toFile(target);
    if (fs.existsSync(source) && fs.existsSync(saved)) {
      const archive=path.join(base,'work/illustrations/revisions');fs.mkdirSync(archive,{recursive:true});
      const initial=path.join(archive,c.key+'-initial.png');
      if(!fs.existsSync(initial))fs.copyFileSync(saved,initial);
    }
    if (fs.existsSync(source)) fs.renameSync(source, saved);
    processed++;
  }
  const before=catalog.reduce((n,c)=>n+fs.statSync(path.join(originals,c.key+'.png')).size,0);
  const after=catalog.reduce((n,c)=>n+fs.statSync(path.join(dir,c.key+'.webp')).size,0);
  fs.writeFileSync(path.join(base,'work/illustrations/optimization.json'),JSON.stringify({count:catalog.length,before,after},null,2));
  console.log(JSON.stringify({count:catalog.length,processed,before,after}));
})().catch(e=>{console.error(e);process.exitCode=1});
