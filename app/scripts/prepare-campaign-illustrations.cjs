const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const sharp = require(process.env.CANAAN_SHARP_MODULE || 'sharp');
const root = path.resolve(__dirname, '../..');
const work = path.join(root, 'app/work/campaign-art-2026-10-31');
const plan = JSON.parse(fs.readFileSync(path.join(root, 'design/art-direction/campaign-art-production-plan-2026-10-31.json'), 'utf8'));
const latest = new Map(plan.generations.map(p => [p.key, p]));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const rel = file => path.relative(root, file).split(path.sep).join('/');
(async () => {
  const manifest = {}, assets = [];
  for (const j of plan.jobs.filter(j => !j.alias)) {
    const p = latest.get(j.key);
    let original;
    if (j.reuse) original = path.join(root, j.reuse);
    else {
      if (!p) throw Error('Génération manquante : ' + j.key);
      original = path.join(work, 'originals', j.key + (p.revision ? '-' + p.revision : '') + '.png');
      if (!fs.existsSync(original)) fs.copyFileSync(p.path, original, fs.constants.COPYFILE_EXCL);
      if (fs.existsSync(p.path) && hash(original) !== hash(p.path)) throw Error('Source différente : ' + j.key);
    }
    const directReuse = j.reuse?.endsWith('.webp');
    const file = directReuse ? path.basename(original) : j.key + '-v1.webp';
    const asset = path.join(root, 'app/public/assets/illustrations', file);
    if (!directReuse && !fs.existsSync(asset)) await sharp(original).resize({ width: 1024, withoutEnlargement: true }).webp({ quality: 88 }).toFile(asset);
    const meta = await sharp(asset).metadata();
    manifest[j.key] = file;
    assets.push({ key: j.key, title: j.title, chapter: j.chapter, kind: j.kind, sourceType: j.reuse ? 'reuse' : 'generated', generatedSource: p?.path, original: rel(original), sourceSha256: hash(original), asset: rel(asset), assetSha256: hash(asset), width: meta.width, height: meta.height, bytes: fs.statSync(asset).size, prompt: j.reuse ? undefined : j.prompt });
  }
  for (const j of plan.jobs.filter(j => j.alias)) {
    if (!manifest[j.alias]) throw Error('Alias introuvable : ' + j.alias);
    manifest[j.key] = manifest[j.alias];
    assets.push({ key: j.key, title: j.title, chapter: j.chapter, kind: j.kind, sourceType: 'character-alias', alias: j.alias, asset: 'app/public/assets/illustrations/' + manifest[j.key] });
  }
  const ordered = Object.fromEntries(plan.jobs.map(j => [j.key, manifest[j.key]]));
  fs.writeFileSync(path.join(root, 'app/src/infrastructure/campaign-illustrations.js'), '/** Campaign objective art. Recurrent characters intentionally share their portrait. */\nexport const CAMPAIGN_ILLUSTRATIONS = Object.freeze(' + JSON.stringify(ordered, null, 2) + ');\n');
  const rejected = plan.generations.filter(p => latest.get(p.key) !== p).map(p => ({ ...p, reason: 'Édran paraissait endormi ou vaincu ; remplacé par un gardien debout et actif.' }));
  const result = { date: plan.date, generator: 'image_gen', encoding: 'Sharp, WebP quality 88, width <= 1024, aspect ratio preserved', counts: { slots: 72, variants: 3, generatedAccepted: 59, reused: 13, characterAliases: 3, newWebpFiles: 64 }, rejected, assets };
  fs.writeFileSync(path.join(root, 'design/art-direction/campagne-illustrations-livraison-2026-10-31.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ keys: Object.keys(manifest).length, uniqueFiles: new Set(Object.values(manifest)).size, newFiles: assets.filter(a => a.sourceType !== 'character-alias' && !a.original.endsWith('.webp')).length, bytes: assets.reduce((n, a) => n + (a.bytes || 0), 0) }));
})().catch(e => { console.error(e); process.exitCode = 1; });
