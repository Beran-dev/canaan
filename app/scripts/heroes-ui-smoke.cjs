const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require(process.env.CANAAN_PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'work/heroes-2026-10-30/ui');
fs.mkdirSync(out, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname), file = path.resolve(root, '.' + (name === '/' ? '/index.html' : name));
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => { if (err) return res.writeHead(404).end(); res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }).end(data); });
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  let context; const errors = [], views = [];
  try {
    context = await chromium.launchPersistentContext(path.join(out, 'isolated-profile'), { channel: 'msedge', headless: true, viewport: { width: 1140, height: 850 }, reducedMotion: 'reduce' });
    const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.goto(`http://127.0.0.1:${server.address().port}/?engine=v2`);
    const quick = await page.evaluate(async () => { const { JourneySession } = await import('/src/application/v2/JourneySession.js'); const text = JSON.stringify(new JourneySession({ seed: 137 }).exportSave()); localStorage.setItem('canaan.v2.journey-save', text); return text; });
    await page.locator('[data-campaign]').click(); await page.locator('[data-new]').click();
    assert.equal(await page.locator('[data-hero-choice]').count(), 0);
    await page.locator('[data-seed]').fill('42'); await page.locator('[data-depart]').click();
    assert.equal(await page.locator('[data-hero-choice]').count(), 5);
    await page.locator('[data-hero-choice="hador"]').focus();
    await page.locator('[data-hero-choice="hador"]').press('Space');
    assert.equal(await page.locator('[data-hero-choice="hador"]').getAttribute('aria-pressed'), 'true');
    const screenshot = async name => {
      await page.evaluate(async () => { await document.fonts.ready; const urls = new Set(); for (const el of document.querySelectorAll('*')) for (const pseudo of [null, '::before', '::after']) for (const m of getComputedStyle(el, pseudo).backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(m[1]); await Promise.all([...urls].map(src => new Promise((resolve, reject) => { const i = new Image(); i.onload = resolve; i.onerror = reject; i.src = src; }))); });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name + ' overflow');
      await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true }); views.push(name);
    };
    for (const width of [1140, 825, 390]) { await page.setViewportSize({ width, height: width === 390 ? 690 : 850 }); await screenshot('selection-' + width); }
    await page.locator('[data-hero-choice="eshara"]').click();
    await page.locator('[data-hero-depart]').click();
    await page.locator('[data-hero-talent]').click(); await page.locator('[data-hero-activate]').click();
    await page.locator('.card-choice').waitFor();
    const pending = await page.evaluate(() => localStorage.getItem('canaan.v2.campaign-save'));
    assert.equal(JSON.parse(pending).options.heroId, 'eshara');
    await page.reload(); await page.locator('[data-campaign]').click(); await page.locator('[data-resume]').click(); await page.locator('.card-choice').waitFor();
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.campaign-save')), pending);
    await screenshot('eshara-order-reloaded-390');
    // Controlled engine fixtures exercise each active through the real UI. Synthetic states stay on the isolated origin.
    for (const width of [1140, 825, 390]) for (const heroId of ['maira', 'elem', 'eshara', 'hador', 'tirsa']) {
      await page.setViewportSize({ width, height: width === 390 ? 690 : 850 });
      await page.evaluate(async heroId => {
        const { V2App } = await import('/src/ui/v2/V2App.js'), { CampaignSession } = await import('/src/application/v2/CampaignSession.js'), { createCampaignEngine } = await import('/src/application/v2/createCampaignEngine.js'), { moveCard } = await import('/src/domain/v2/zones.js'), { HEROES } = await import('/src/content/v2/heroes.js');
        if (!window.heroView) { document.querySelector('.game-dialog')?.remove(); window.heroView = new V2App(document.querySelector('#app')); }
        const a = window.heroView; a.cancel(); const engine = createCampaignEngine();
        const fixtureEngine = { ...engine, createRun(options) { const s = engine.createRun(options); const id = HEROES[heroId].cardId;
          s.region.preparations.push('toits'); moveCard(s, id, { objectiveId: heroId === 'elem' ? 'rooftops' : 'evacuation' });
          if (heroId === 'maira') moveCard(s, 'm10', { objectiveId: 'evacuation' });
          if (heroId === 'tirsa') moveCard(s, 'm3', { zone: 'discard' });
          return s; } };
        a.mode = 'campaign'; a.session = new CampaignSession({ seed: 42, difficulty: 'normal', heroId, banner: 'builders' }, fixtureEngine); a.saveStore = { write: () => true }; a.screen = 'game'; a.display = a.session.getState(); a.render(a.display);
      }, heroId);
      await page.locator('[data-hero-talent]').click(); await screenshot(heroId + '-active-' + width);
      if (heroId === 'elem') await page.locator('[data-hero-target="rooftops"]').click();
      else if (heroId === 'tirsa') await page.locator('[data-reward-card="m3"]').click();
      else await page.locator('[data-hero-activate]').click();
      await page.waitForFunction(() => !window.heroView.busy);
      assert(await page.evaluate(() => window.heroView.session.getState().campaign.heroes.activeUsed));
      if (heroId === 'eshara') { await page.locator('[data-board]').click(); await page.locator('.decision-review button').click(); assert.equal(await page.locator('.card-choice').count(), 1); }
    }
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.journey-save')), quick);
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'checks.json'), JSON.stringify({ views, keyboardSelection: true, fiveHeroesSelected: true, fiveActivesExecuted: true, pendingDecisionReloadIdentical: true, journeyUnchanged: true, reducedMotion: true, errors }, null, 2));
    console.log(views.length + ' vues héros, cinq actifs UI, reprise pendant décision, voyage préservé : OK');
  } finally { await context?.close(); await new Promise(r => server.close(r)); }
})().catch(e => { console.error(e); process.exitCode = 1; });
