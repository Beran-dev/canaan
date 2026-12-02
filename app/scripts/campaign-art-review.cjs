const fs = require('node:fs'), path = require('node:path');
const sharp = require(process.env.CANAAN_SHARP_MODULE || 'sharp');
const root = path.resolve(__dirname, '../..');
const provenance = JSON.parse(fs.readFileSync(path.join(root, 'design/art-direction/campagne-illustrations-livraison-2026-10-31.json')));
const plan = JSON.parse(fs.readFileSync(path.join(root, 'design/art-direction/campaign-art-production-plan-2026-10-31.json')));
const ordered = plan.jobs.map(j => provenance.assets.find(a => a.key === j.key));
const esc = text => String(text ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
(async () => {
  const out = path.join(root, 'app/work/campaign-art-2026-10-31/review'); fs.mkdirSync(out, { recursive: true });
  for (let page = 0; page * 20 < ordered.length; page++) {
    const cells = [];
    for (const [i, p] of ordered.slice(page * 20, page * 20 + 20).entries()) {
      const left = i % 4 * 330, top = Math.floor(i / 4) * 265;
      cells.push({ input: await sharp(path.join(root, p.asset)).resize(320, 213, { fit: 'cover' }).toBuffer(), left, top });
      cells.push({ input: Buffer.from(`<svg width="320" height="48"><rect width="320" height="48" fill="#e6d5b5"/><text x="5" y="17" font-size="11">${esc(p.chapter || 'variante')}</text><text x="5" y="34" font-size="10">${esc(p.title || p.key)}</text></svg>`), left, top: top + 213 });
    }
    await sharp({ create: { width: 1320, height: 1325, channels: 3, background: '#29251f' } }).composite(cells).png().toFile(path.join(out, `contact-${page + 1}.png`));
  }
  const sections = [];
  for (const chapter of [...new Set(ordered.map(p => p.chapter || 'Variantes'))]) {
    sections.push(`<section><h2>${esc(chapter)}</h2><div class="grid">${ordered.filter(p => (p.chapter || 'Variantes') === chapter).map(p => `<figure><a href="../../${encodeURI(p.asset)}"><img loading="lazy" src="../../${encodeURI(p.asset)}" alt="${esc(p.title || p.key)}"></a><figcaption><strong>${esc(p.title || p.key)}</strong><small>${esc(p.key)} · ${p.sourceType === 'generated' ? 'nouvelle illustration' : p.alias ? 'portrait récurrent' : 'réemploi'}</small></figcaption></figure>`).join('')}</div></section>`);
  }
  fs.writeFileSync(path.join(root, 'design/art-direction/campagne-illustrations-galerie-2026-10-31.html'), `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Canaan — illustrations de campagne</title><style>body{margin:auto;padding:24px;max-width:1440px;background:#29251f;color:#eedfc2;font:18px Georgia,serif}h1{margin-bottom:8px}p{max-width:80ch;line-height:1.5}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:20px}figure{margin:0;background:#e6d5b5;color:#33291f}img{display:block;width:100%;aspect-ratio:3/2;object-fit:cover}figcaption{padding:12px}small{display:block;margin-top:8px;overflow-wrap:anywhere;font:12px sans-serif}section{margin:36px 0}</style><h1>Canaan — illustrations de campagne</h1><p>72 emplacements et trois variantes d’antagonistes. Cliquez une image pour voir son fichier de production. Les réemplois et portraits partagés sont indiqués ; la carte et les ambiances de finition constituent un autre lot.</p>${sections.join('')}</html>`);
  console.log('Galerie et quatre planches de contrôle créées.');
})().catch(e => { console.error(e); process.exitCode = 1; });
