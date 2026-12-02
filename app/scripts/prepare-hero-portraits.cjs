const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const sharp = require(process.env.CANAAN_SHARP_MODULE || 'sharp');
const root = path.resolve(__dirname, '..');
const provenancePath = path.resolve(root, '../design/art-direction/heroes-portraits-2026-10-30.json');
(async () => {
  const provenance = JSON.parse(fs.readFileSync(provenancePath, 'utf8'));
  const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  for (const p of provenance.portraits) {
    const original = path.resolve(root, '..', p.original), asset = path.resolve(root, '..', p.asset);
    fs.mkdirSync(path.dirname(original), { recursive: true });
    if (!fs.existsSync(original)) fs.copyFileSync(p.generatedSource, original, fs.constants.COPYFILE_EXCL);
    if (hash(original) !== hash(p.generatedSource)) throw Error('Original différent : ' + p.id);
    if (!fs.existsSync(asset)) await sharp(original).resize({ width: 768, withoutEnlargement: true }).webp({ quality: 88 }).toFile(asset);
    p.sourceSha256 = hash(original); p.assetSha256 = hash(asset);
    const meta = await sharp(asset).metadata(); p.width = meta.width; p.height = meta.height; p.bytes = fs.statSync(asset).size;
  }
  fs.writeFileSync(provenancePath, JSON.stringify(provenance, null, 2) + '\n');
  console.log(provenance.portraits.map(p => ({ id: p.id, width: p.width, height: p.height, bytes: p.bytes })));
})().catch(error => { console.error(error); process.exitCode = 1; });
