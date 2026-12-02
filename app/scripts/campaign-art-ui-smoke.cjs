const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
const { chromium } = require(process.env.CANAAN_PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'work/campaign-art-2026-10-31/ui');
fs.mkdirSync(out, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ttf': 'font/ttf' };
// A component harness, not a campaign save: no progression or user profile is touched.
const server = http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (name === '/') return res.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><link rel="stylesheet" href="/src/ui/styles/index.css"><div id="app" class="screen-game"></div></html>');
  const file = path.resolve(root, '.' + name);
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (e, data) => e ? res.writeHead(404).end() : res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }).end(data));
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); let browser;
  const errors = [], external = [], views = [], details = [];
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
    const context = await browser.newContext({ viewport: { width: 1140, height: 850 }, reducedMotion: 'reduce' });
    const page = await context.newPage(), origin = `http://127.0.0.1:${server.address().port}`;
    page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    page.on('request', r => { if (!r.url().startsWith(origin) && !r.url().startsWith('data:')) external.push(r.url()); });
    await page.goto(origin);
    let ids = await page.evaluate(async () => {
      const { CAMPAIGN_REGIONS, campaignAntagonistTitle } = await import('/src/content/v2/campaign.js');
      const { createCampaignEngine } = await import('/src/application/v2/createCampaignEngine.js');
      const { RegionBoard } = await import('/src/ui/v2/RegionBoard.js');
      const { ObjectiveDetails } = await import('/src/ui/v2/DetailSheets.js');
      const { objectiveIllustrationKey, illustrationUrl } = await import('/src/infrastructure/illustrations.js');
      const { CAMPAIGN_ILLUSTRATIONS } = await import('/src/infrastructure/campaign-illustrations.js');
      localStorage.setItem('canaan.v2.journey-save', 'unchanged journey test marker');
      localStorage.setItem('canaan.v2.campaign-save', 'unchanged campaign test marker');
      const engine = createCampaignEngine();
      window.renderArtChapter = async (id, absent = false) => {
        const region = CAMPAIGN_REGIONS[id], s = engine.createRun({ seed: 137 });
        s.region = { ...s.region, ...structuredClone(region), preparations: [] };
        s.objectives = [region.main, region.antagonist, ...region.encounters].map(o => ({ ...structuredClone(o), attached: [], status: 'active', bornTurn: 0 }));
        if (absent) s.campaign.facts = { 'sevra-neutralisee': true, 'aram-neutralise': true };
        s.objectives[1].title = campaignAntagonistTitle(s, region);
        const before = JSON.stringify(s), host = document.querySelector('#app');
        host.innerHTML = '<div class="game-shell v2-shell campaign-shell"><header class="game-header"><b>CANAAN</b><h1></h1><small>Relecture des illustrations</small></header><main class="game-layout"><div class="board-slot"></div><div class="hand-slot"></div><div class="resources-slot"></div></main></div>';
        host.querySelector('h1').textContent = region.name;
        host.querySelector('.board-slot').append(RegionBoard(s, engine, { selected: null, onAssign() {}, onInspect() {}, onPay() {}, onDragPreview() {}, onDetails(o) {
          const wrap = document.createElement('dialog'); wrap.className = 'game-dialog';
          wrap.append(ObjectiveDetails(s, o, () => { wrap.close(); wrap.remove(); })); host.append(wrap); wrap.showModal();
        } }));
        const checks = [];
        for (const o of s.objectives) {
          const expected = illustrationUrl(objectiveIllustrationKey(id, o));
          const card = document.getElementById('objective-' + o.id);
          if (!card.querySelector('.objective-landscape').style.backgroundImage.includes(expected)) throw Error('Plateau sans image : ' + o.id);
          if (card.querySelector('.objective-preview-art')?.src !== expected) throw Error('Survol incohérent : ' + o.id);
          const detail = ObjectiveDetails(s, o, () => {});
          if (detail.querySelector('.detail-illustration')?.src !== expected) throw Error('Fiche incohérente : ' + o.id);
          const image = new Image(); image.src = expected; await image.decode(); checks.push(o.id);
        }
        await document.fonts.ready;
        if (JSON.stringify(s) !== before) throw Error('Consultation ayant muté le domaine');
        return checks;
      };
      await Promise.all(Object.keys(CAMPAIGN_ILLUSTRATIONS).map(async key => { const i = new Image(); i.src = illustrationUrl(key); await i.decode(); }));
      return Object.keys(CAMPAIGN_REGIONS);
    });
    if (process.env.CANAAN_ART_CROP_ONLY) ids = ['canaan-siege', 'sarel-flight', 'meren-archives'];
    for (const width of [1140, 825, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 690 : 850 });
      for (const id of ids) {
        const checks = await page.evaluate(id => window.renderArtChapter(id), id); details.push({ width, id, objectives: checks.length });
        assert.equal(checks.length, 6);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${id}/${width} overflow`);
        const name = `${id}-${width}`; await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true }); views.push(name);
      }
      for (const id of ['pursuer-camp', 'canaan-lands', 'canaan-liberation']) {
        await page.evaluate(id => window.renderArtChapter(id, true), id);
        const name = `${id}-officers-${width}`; await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true }); views.push(name);
      }
      await page.locator('.antagonist-objective [data-info]').click();
      assert(await page.locator('.game-dialog').isVisible());
      await page.locator('.detail-illustration').evaluate(i => i.decode());
      await page.screenshot({ path: path.join(out, `officers-detail-${width}.png`), fullPage: true });
      await page.locator('.detail-sheet footer button').click();
    }
    assert.deepEqual(await page.evaluate(() => Object.fromEntries(Object.entries(localStorage))), { 'canaan.v2.journey-save': 'unchanged journey test marker', 'canaan.v2.campaign-save': 'unchanged campaign test marker' });
    assert.deepEqual(errors, []); assert.deepEqual(external, []);
    fs.writeFileSync(path.join(out, process.env.CANAAN_ART_CROP_ONLY ? 'crop-checks.json' : 'checks.json'), JSON.stringify({ boardViews: views.length, detailViews: 3, decodedKeys: 75, details, views, domainUnchanged: true, storageUnchanged: true, errors, external }, null, 2));
    console.log(`${views.length} plateaux, 3 fiches, 75 images décodées ; état/stockage préservés, aucune erreur ni requête externe.`);
  } finally { await browser?.close(); await new Promise(r => server.close(r)); }
})().catch(e => { console.error(e); process.exitCode = 1; });
