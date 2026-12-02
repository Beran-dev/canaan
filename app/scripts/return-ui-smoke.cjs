const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require(process.env.CANAAN_PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'work/return-2026-10-31/ui');
fs.mkdirSync(out, { recursive: true });
const fixtures = JSON.parse(fs.readFileSync(path.join(out, '../fixtures.json')));
const chapters = ['quarry-captives', 'water-sanctuary', 'pass-fortress', 'oath-house', 'pursuer-camp'];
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
    const restore = async save => { await page.evaluate(save => localStorage.setItem('canaan.v2.campaign-save', JSON.stringify(save)), save); await page.reload(); await page.locator('[data-campaign]').click(); await page.locator('[data-resume]').click(); };
    const capture = async name => {
      await page.mouse.move(0, 0);
      await page.evaluate(async () => {
        document.activeElement?.blur(); for (const el of document.querySelectorAll(':popover-open')) el.hidePopover();
        await document.fonts.ready; const urls = new Set();
        for (const el of document.querySelectorAll('*')) for (const pseudo of [null, '::before', '::after']) for (const m of getComputedStyle(el, pseudo).backgroundImage.matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(m[1]);
        await Promise.all([...urls].map(src => new Promise((resolve, reject) => { const i = new Image(); i.onload = resolve; i.onerror = reject; i.src = src; })));
        await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
      });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name + ' overflow');
      await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true }); views.push(name);
    };
    for (const width of [1140, 825, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 690 : 850 });
      for (const key of ['hub', 'partialHub', ...chapters, 'meren-archives', 'remat-crossing', 'promotion', 'volunteer', 'complete']) {
        assert(fixtures[key], 'Fixture absente : ' + key); await restore(fixtures[key]);
        if (key === 'hub') assert.equal(await page.locator('[data-choose-confrontation]').count(), 5);
        if (key === 'partialHub') { assert.equal(await page.locator('[data-choose-confrontation]').count(), 4); assert.match(await page.locator('[data-confrontation="quarry-captives"]').innerText(), /Accomplie/); }
        if ([...chapters, "meren-archives", "remat-crossing"].includes(key)) {
          assert.equal(await page.locator('.main-slot > .objective').count(), 2); assert.equal(await page.locator('.secondary-grid > .objective').count(), 4);
          if (key === 'oath-house') { assert.match(await page.locator('.antagonist-objective').getAttribute('title'), /aucune blessure/); assert.equal(await page.locator('.antagonist-objective .objective-danger-signals .objective-threat-icon b').innerText(), '+1'); }
        }
        if (['promotion', 'volunteer'].includes(key)) { assert.equal(await page.locator('.card-choice').count(), 1); await page.locator('[data-board]').click(); await page.locator('.decision-review button').click(); assert.equal(await page.locator('.card-choice').count(), 1); }
        if (key === 'complete') { assert.match(await page.locator('.campaign-stop').innerText(), /10\/10 chapitres/); assert.match(await page.locator('.campaign-stop').innerText(), /5\/5 confrontations/); assert.match(await page.locator('.campaign-stop').innerText(), /terres de Canaan/); }
        await capture(key + '-' + width);
      }
    }
    // Actual hub choice with keyboard; public commands persist a chapter checkpoint.
    await restore(fixtures.hub);
    await page.locator('[data-choose-confrontation="oath-house"]').focus(); await page.locator('[data-choose-confrontation="oath-house"]').press('Enter');
    await page.locator('.v2-shell[data-resolving="false"]').waitFor();
    const chosenSave = await page.evaluate(() => localStorage.getItem('canaan.v2.campaign-save'));
    assert.equal(JSON.parse(chosenSave).commands.at(-1).chapterId, 'oath-house');
    await page.reload(); await page.locator('[data-campaign]').click(); await page.locator('[data-resume]').click();
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.campaign-save')), chosenSave);
    // Refusing a volunteer does not remove the central liberation fact.
    await restore(fixtures.volunteer); await page.locator('[data-ignore]').click();
    await page.locator('.campaign-stop').waitFor(); assert.match(await page.locator('.campaign-stop').innerText(), /captifs ont quitté/);
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.journey-save')), quick);
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'checks.json'), JSON.stringify({ views, keyboardChoice: true, chosenRouteReloadIdentical: true, rewardsConsultable: true, volunteerRefusalPreservesLiberation: true, journeyPreserved: true, errors }, null, 2));
    console.log(views.length + ' vues confrontations, choix clavier/reprise/récompenses, voyage préservé : OK');
  } finally { await context?.close(); await new Promise(r => server.close(r)); }
})().catch(e => { console.error(e); process.exitCode = 1; });
