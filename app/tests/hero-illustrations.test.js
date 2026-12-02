import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { HEROES } from '../src/content/v2/heroes.js';
import { HERO_ILLUSTRATIONS } from '../src/infrastructure/hero-illustrations.js';
import { illustrationUrl, cardIllustrationKey } from '../src/infrastructure/illustrations.js';

test('dedicated art follows hero identity across instances while ordinary caravan members keep theirs', () => {
  for (const [heroId, h] of Object.entries(HEROES)) {
    const ordinary = { id: h.cardId };
    assert.equal(cardIllustrationKey(ordinary), `card-${h.cardId}`);
    const hero = { id: 'instance-99', definitionId: h.cardId, heroId };
    assert.equal(cardIllustrationKey(hero), `hero-${heroId}`);
    assert.notEqual(illustrationUrl(cardIllustrationKey(hero)), illustrationUrl(cardIllustrationKey(ordinary)));
  }
  assert.equal(cardIllustrationKey({ id: 'm1', heroId: 'unknown' }), 'card-m1');
});

test('five hero assets are distinct WebP files matching their generation provenance', () => {
  const provenance = JSON.parse(fs.readFileSync(new URL('../../design/art-direction/heroes-portraits-2026-10-30.json', import.meta.url)));
  const hashes = new Set();
  for (const [key, file] of Object.entries(HERO_ILLUSTRATIONS)) {
    const data = fs.readFileSync(new URL('../public/assets/illustrations/' + file, import.meta.url));
    assert.equal(data.toString('ascii', 8, 12), 'WEBP');
    const hash = createHash('sha256').update(data).digest('hex');
    assert(!hashes.has(hash)); hashes.add(hash);
    const p = provenance.portraits.find(p => key === 'hero-' + p.id);
    assert.equal(hash, p.assetSha256);
    assert.equal(p.width, 768); assert.equal(p.height, 960);
    const ordinary = fs.readFileSync(new URL(`../public/assets/illustrations/card-${HEROES[p.id].cardId}.webp`, import.meta.url));
    assert.notEqual(hash, createHash('sha256').update(ordinary).digest('hex'));
  }
  assert.equal(hashes.size, 5);
});
