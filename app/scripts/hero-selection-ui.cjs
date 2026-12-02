const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require(process.env.CANAAN_PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), out = path.resolve(root, process.env.CANAAN_HERO_SELECTION_OUT || 'work/hero-selection-2026-10-30');
fs.mkdirSync(out, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname), file = path.resolve(root, '.' + (name === '/' ? '/index.html' : name));
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  fs.readFile(file, (err, data) => { if (err) return res.writeHead(404).end(); res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }).end(data); });
});
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); let context; const errors = [], views = [];
  try {
    context = await chromium.launchPersistentContext(path.join(out, 'test-profile'), { channel: 'msedge', headless: true, viewport: { width: 1140, height: 850 }, reducedMotion: 'reduce' });
    const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.goto(`http://127.0.0.1:${server.address().port}/?engine=v2`);
    const quick = await page.evaluate(async () => { const { JourneySession } = await import('/src/application/v2/JourneySession.js'); const text = JSON.stringify(new JourneySession({ seed: 137 }).exportSave()); localStorage.setItem('canaan.v2.journey-save', text); return text; });
    await page.locator('[data-campaign]').click(); await page.locator('[data-new]').click();
    assert.equal(await page.locator('[data-hero-choice]').count(), 0);
    await page.locator('.caravan-option:has(input[value="watchers"])').click();
    assert.match(await page.locator('[data-depart]').innerText(), /Choisir votre héros/);
    await page.locator('[data-difficulty]').selectOption('hard'); await page.locator('[data-seed]').fill('137');
    await page.locator('[data-depart]').click();
    assert.equal(await page.locator('[data-hero-choice]').count(), 5);
    assert.equal(await page.locator('[data-seed]').count(), 0);
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.campaign-save')), null);
    await page.locator('[data-hero-choice="hador"]').focus(); await page.locator('[data-hero-choice="hador"]').press('Space');
    await page.locator('[data-hero-choice="hador"]').press('ArrowRight');
    assert.equal(await page.locator('[data-hero-choice="tirsa"]').getAttribute('aria-pressed'), 'true');
    await page.locator('[data-hero-back]').click();
    assert.equal(await page.locator('[data-seed]').inputValue(), '137'); assert.equal(await page.locator('[data-difficulty]').inputValue(), 'hard');
    assert.equal(await page.locator('[data-caravan-tab="watchers"]').getAttribute('aria-pressed'), 'true');
    await page.locator('[data-depart]').click(); assert.equal(await page.locator('[data-hero-choice="tirsa"]').getAttribute('aria-pressed'), 'true');
    await page.locator('[data-hero-choice="maira"]').click();
    for (const width of [1140, 825, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 690 : 850 });
      await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); window.scrollTo(0, 0); });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), width + ' overflow');
      assert.equal(await page.locator('.hero-portrait-frame img').count(), 5);
      if (process.env.CANAAN_HERO_PORTRAITS_CHECK) assert((await page.locator('.hero-portrait-frame img').evaluateAll(imgs => imgs.map(i => i.src))).every(src => /hero-(maira|elem|eshara|hador|tirsa)-v1\.webp$/.test(src)));
      await page.screenshot({ path: path.join(out, `heroes-${width}.png`), fullPage: true }); views.push(width);
    }
    await page.locator('[data-hero-choice="eshara"]').click(); await page.locator('[data-hero-depart]').click();
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem('canaan.v2.campaign-save')));
    assert.deepEqual(save.options, { seed: 137, difficulty: 'hard', banner: 'watchers', heroId: 'eshara' });
    assert.equal(await page.locator('.v2-shell').count(), 1);
    if (process.env.CANAAN_HERO_PORTRAITS_CHECK) {
      const proof = await page.evaluate(async save => {
        const { CampaignSession } = await import('/src/application/v2/CampaignSession.js'), { allMembers } = await import('/src/domain/v2/zones.js'), { cardIllustrationKey } = await import('/src/infrastructure/illustrations.js'), { CardDetails } = await import('/src/ui/v2/DetailSheets.js'), { Dialog } = await import('/src/ui/components/Dialog.js');
        const session = new CampaignSession(); session.restore(save); const state = session.getState(), before = JSON.stringify(state), hero = allMembers(state).find(c => c.heroId), ordinary = allMembers(state).find(c => !c.heroId);
        const dialog = new Dialog(); dialog.open('hero-portrait-proof', CardDetails(state, hero, () => dialog.close())); window.portraitProofDialog = dialog;
        return { heroKey: cardIllustrationKey(hero), ordinaryKey: cardIllustrationKey(ordinary), same: before === JSON.stringify(state) };
      }, save);
      assert.equal(proof.heroKey, 'hero-eshara'); assert(proof.ordinaryKey.startsWith('card-')); assert(proof.same);
      await page.locator('.detail-sheet img').evaluate(img => img.decode());
      await page.screenshot({ path: path.join(out, 'hero-detail-390.png'), fullPage: true });
      await page.evaluate(() => window.portraitProofDialog.destroy());
    }
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.journey-save')), quick);
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'checks.json'), JSON.stringify({ views, separateScreen: true, backPreservesOptions: true, keyboard: true, selectedHeroPersisted: true, noSaveBeforeDeparture: true, journeyPreserved: true, errors }, null, 2));
    console.log('Écran héros distinct, trois formats, retour/clavier/départ/sauvegardes : OK');
  } finally { await context?.close(); await new Promise(r => server.close(r)); }
})().catch(e => { console.error(e); process.exitCode = 1; });
