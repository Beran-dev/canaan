import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { CARD_DEFINITIONS } from '../src/content/cards.js';
import { JOURNEY_REGIONS } from '../src/content/v2/journey.js';
import { recruitPool } from '../src/content/v2/recruits.js';
import { SUPPORT_POWERS } from '../src/content/v2/support-powers.js';
import { ILLUSTRATIONS } from '../src/infrastructure/illustration-manifest.js';
import { cardIllustrationKey, objectiveIllustrationKey, illustrationUrl } from '../src/infrastructure/illustrations.js';

test('ordinary content retains its registered illustrations; new exceptionals await dedicated art', () => {
  const cards = [...CARD_DEFINITIONS, ...SUPPORT_POWERS, ...Object.keys(JOURNEY_REGIONS).flatMap(id=>recruitPool(id,true))];
  const keys = cards.map(c=>cardIllustrationKey(c));
  assert.equal(new Set(keys).size,cards.length);
  for (const c of cards) {
    assert.equal(cardIllustrationKey({...c, definitionId:c.id, id:'instance-999'}),cardIllustrationKey(c));
    assert.equal(cardIllustrationKey({...c,id:'legacy-preview'}),cardIllustrationKey(c));
  }
  for (const [id,r] of Object.entries(JOURNEY_REGIONS)) for(const o of [r.main,...r.encounters]) {
    const key = objectiveIllustrationKey(id,o);
    if(o.exceptional) { assert.equal(illustrationUrl(key),null); continue; }
    assert.ok(illustrationUrl(key),key);
    keys.push(key);
  }
  assert.equal(new Set(keys).size,keys.length);
});

test('illustrations are real, distinct local WebP files; resources cover reward art', () => {
  const hashes = new Set();
  for(const [key,name] of Object.entries(ILLUSTRATIONS)) {
    const buffer=fs.readFileSync(new URL('../public/assets/illustrations/'+name,import.meta.url));
    assert.equal(buffer.toString('ascii',8,12),'WEBP',key);
    const hash=createHash('sha256').update(buffer).digest('hex');
    assert.ok(!hashes.has(hash),'Duplicate image: '+key);
    hashes.add(hash);
  }
  for (const key of ['vivres','command','hp','shield','passage','ouvrage','itineraire','recruit','power','scout','cards','hourglass','equipment-guerre','equipment-science','equipment-travail']) assert.ok(illustrationUrl('item-'+key),key);
});
