const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require(process.env.CANAAN_PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'work/tazir-2026-10-30/ui');
fs.mkdirSync(out, { recursive: true });
const fixtures = JSON.parse(fs.readFileSync(path.join(out, '../fixtures.json')));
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
    async function restore(save) {
      await page.evaluate(save => localStorage.setItem('canaan.v2.campaign-save', JSON.stringify(save)), save);
      await page.reload(); await page.locator('[data-campaign]').click(); await page.locator('[data-resume]').click();
    }
    for (const width of [1140, 825, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 690 : 850 });
      for (const key of ['haltBeforeTazir', 'tazir', 'choice', 'complete']) {
        assert(fixtures[key], key + ' fixture absent'); await restore(fixtures[key]);
        if (key === 'haltBeforeTazir') { assert.match(await page.locator('.campaign-stop h1').innerText(), /Tazir/); assert(await page.locator('[data-leave]').isDisabled()); }
        if (key === 'tazir') {
          assert.match(await page.locator('.v2-region-heading').innerText(), /Tazir/);
          assert.equal(await page.locator('.main-slot > .objective').count(), 2); assert.equal(await page.locator('.secondary-grid > .objective').count(), 4);
          assert.match(await page.locator('.antagonist-objective').innerText(), /Prévôt/);
          await page.locator('#objective-refuge-water [data-info]').click(); assert.match(await page.locator('.detail-sheet').innerText(), /canal/i); await page.locator('.detail-sheet footer button').click();
        }
        if (key === 'choice') { assert.equal(await page.locator('[data-option="support-distributors"]').count(), 1); await page.locator('[data-board]').click(); await page.locator('.decision-review button').click(); assert.equal(await page.locator('[data-option="share-depots"]').count(), 1); }
        if (key === 'complete') { assert.equal(await page.locator('[data-confrontation]').count(), 5); assert.equal(await page.locator('[data-confrontation] button').count(), 0); assert.match(await page.locator('.campaign-stop').innerText(), /3\/3 chapitres/); }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), width + ' ' + key + ' overflow');
        await page.mouse.move(0, 0);
        await page.evaluate(() => { document.activeElement?.blur(); for (const el of document.querySelectorAll(':popover-open')) el.hidePopover(); });
        await page.evaluate(async () => { await document.fonts.ready; const urls = new Set(); for (const el of document.querySelectorAll('*')) for (const pseudo of [null, '::before', '::after']) for (const m of getComputedStyle(el, pseudo).backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(m[1]); await Promise.all([...urls].map(src => new Promise((resolve, reject) => { const i = new Image(); i.onload = resolve; i.onerror = reject; i.src = src; }))); await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
        await page.screenshot({ path: path.join(out, `${key}-${width}.png`), fullPage: true }); views.push({ width, key });
      }
    }
    // Resolve the new choice through the UI; the gain is applied once, before the terminal screen.
    await restore(fixtures.choice); await page.locator('[data-option="share-depots"]').click();
    await page.locator('[data-confrontation]').first().waitFor();
    const finalSave = await page.evaluate(() => localStorage.getItem('canaan.v2.campaign-save'));
    await page.reload(); await page.locator('[data-campaign]').click(); await page.locator('[data-resume]').click();
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.campaign-save')), finalSave);
    // Real halt boundary, then saved chapter-three start.
    await restore(fixtures.haltBeforeTazir); await page.locator('[data-activity="forage"]').click();
    await page.locator('[data-leave]:enabled').waitFor(); await page.locator('[data-leave]').click();
    await page.locator('.v2-shell[data-resolving="false"]').waitFor(); assert.match(await page.locator('.v2-region-heading').innerText(), /Tazir/);
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.journey-save')), quick);
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'checks.json'), JSON.stringify({ views, actualTransition: true, choiceAndReload: true, fiveConfrontationsPreviewOnly: true, journeyPreserved: true, errors }, null, 2));
    console.log('12 vues Tazir/halte/choix/fin, transition et reprise, voyage préservé : OK');
  } finally { await context?.close(); await new Promise(r => server.close(r)); }
})().catch(e => { console.error(e); process.exitCode = 1; });
