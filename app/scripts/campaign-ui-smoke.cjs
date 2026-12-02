const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { chromium } = require(process.env.CANAAN_PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'work/campaign-2026-10-30/ui');
fs.mkdirSync(out, { recursive: true });
const fixtures = JSON.parse(fs.readFileSync(path.join(out, '../fixtures.json')));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ttf': 'font/ttf', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const file = path.resolve(root, '.' + (name === '/' ? '/index.html' : name));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, bytes) => { if (err) { res.writeHead(404).end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' }).end(bytes); });
});
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let context;
  const errors = [], views = [];
  try {
    context = await chromium.launchPersistentContext(path.join(out, 'test-profile'), { channel: 'msedge', headless: true, viewport: { width: 1140, height: 850 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    const base = `http://127.0.0.1:${server.address().port}/?engine=v2`;
    await page.goto(base);
    const quick = await page.evaluate(async () => {
      const { JourneySession } = await import('/src/application/v2/JourneySession.js');
      const save = JSON.stringify(new JourneySession({ seed: 137 }).exportSave());
      localStorage.setItem('canaan.v2.journey-save', save);
      return save;
    });
    await page.reload();
    await page.locator('[data-campaign]').click();
    await page.locator('[data-new]').click();
    assert.match(await page.locator('.caravan-select-intro').innerText(), /héros à venir/);
    assert.match(await page.locator('[data-difficulty]').innerText(), /départ 9 vivres/);
    await page.locator('[data-seed]').fill('42');
    await page.locator('[data-depart]').click();
    assert.equal(await page.locator('.main-slot > .objective').count(), 2);
    assert.equal(await page.locator('.secondary-grid > .objective').count(), 4);
    const wait = () => page.locator('.v2-shell[data-resolving="false"]').waitFor();
    const first = page.locator('.hand-card:not(.power-card)').first();
    const id = await first.getAttribute('data-card-id');
    await first.click();
    await page.locator('[data-objective="rooftops"]').click();
    await wait();
    assert.equal(await page.locator(`#objective-rooftops [data-member-id="${id}"]`).count(), 1);
    const second = page.locator('.hand-card:not(.power-card)').first(), dragId = await second.getAttribute('data-card-id');
    const from = await second.boundingBox(), target = await page.locator('#objective-aram-siege').boundingBox();
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 18 });
    await page.mouse.up(); await wait();
    assert.equal(await page.locator(`#objective-aram-siege [data-member-id="${dragId}"]`).count(), 1);
    const current = await page.evaluate(() => localStorage.getItem('canaan.v2.campaign-save'));
    await page.reload(); await page.locator('[data-campaign]').click(); await page.locator('[data-resume]').click(); await wait();
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.campaign-save')), current);
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.journey-save')), quick);
    // Real saved checkpoints, resumed through the public menu on the isolated origin.
    for (const width of [1140, 825, 390]) {
      await page.setViewportSize({ width, height: width === 390 ? 690 : 850 });
      for (const key of ['sarel', 'camp', 'equipment', 'complete']) {
        assert(fixtures[key], `fixture ${key} absent`);
        await page.evaluate(save => localStorage.setItem('canaan.v2.campaign-save', JSON.stringify(save)), fixtures[key]);
        await page.reload(); await page.locator('[data-campaign]').click(); await page.locator('[data-resume]').click();
        if (key === 'sarel') {
          assert.equal(await page.locator('.secondary-grid > .objective').count(), 4);
          assert.match(await page.locator('.antagonist-objective').innerText(), /Sévra/);
          await page.locator('#objective-marsh-exit [data-info]').click();
          assert.match(await page.locator('.detail-sheet').innerText(), /vague/i);
          await page.locator('.detail-sheet footer button').click();
        }
        if (key === 'complete') assert.match(await page.locator('.campaign-stop').innerText(), /Tazir n’est pas encore disponible/);
        if (key === 'equipment') {
          assert.equal(await page.locator('.card-choice').count(), 1);
          await page.locator('[data-board]').click();
          await page.locator('.decision-review button').click();
          assert.equal(await page.locator('.card-choice').count(), 1);
        }
        if (key === 'camp') assert.equal(await page.locator('[data-activity]').count(), 3);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${key} overflow ${width}`);
        await page.mouse.move(0, 0);
        // CSS portraits and frames load after render; inspect complete assets, not placeholders.
        await page.evaluate(async () => {
          await document.fonts.ready;
          const urls = new Set();
          for (const el of document.querySelectorAll('*')) for (const pseudo of [null, '::before', '::after']) {
            const background = getComputedStyle(el, pseudo).backgroundImage;
            for (const match of background.matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(match[1]);
          }
          await Promise.all([...urls].map(src => new Promise((resolve, reject) => { const img = new Image(); img.onload = resolve; img.onerror = () => reject(Error('Image absente : ' + src)); img.src = src; })));
          await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
        });
        await page.screenshot({ path: path.join(out, `${key}-${width}.png`), fullPage: true });
        views.push({ key, width });
      }
    }
    // Halt decisions also allow consultation and returning to the pending offer.
    await page.evaluate(save => localStorage.setItem('canaan.v2.campaign-save', JSON.stringify(save)), fixtures.camp);
    await page.reload(); await page.locator('[data-campaign]').click(); await page.locator('[data-resume]').click();
    await page.locator('[data-activity="heal"]').click();
    await page.locator('.card-choice').waitFor();
    await page.locator('[data-board]').click();
    await page.locator('[data-decision-return]').click();
    assert.equal(await page.locator('.card-choice').count(), 1);
    // Halt activity through the actual UI and subsequent restore in Sarel.
    await page.evaluate(save => localStorage.setItem('canaan.v2.campaign-save', JSON.stringify(save)), fixtures.camp);
    await page.reload(); await page.locator('[data-campaign]').click(); await page.locator('[data-resume]').click();
    await page.locator('[data-activity="forage"]').click();
    await page.locator('[data-leave]:enabled').waitFor();
    assert.equal(await page.locator('[data-activity]:enabled').count(), 0);
    await page.locator('[data-leave]').click(); await wait();
    assert.match(await page.locator('.v2-region-heading').innerText(), /Sarel/);
    assert.equal(await page.evaluate(() => localStorage.getItem('canaan.v2.journey-save')), quick);
    assert.deepEqual(errors, []);
    fs.writeFileSync(path.join(out, 'checks.json'), JSON.stringify({ views, click: true, pointerDrag: true, reloadUnchanged: true, journeySaveUnchanged: true, haltAndTransition: true, reducedMotion: true, errors }, null, 2));
    console.log('12 vues campagne, clic/glisser/reprise/halte, voyage préservé : OK');
  } finally { await context?.close(); await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
