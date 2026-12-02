import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { CAMPAIGN_REGIONS, campaignAntagonistTitle } from '../src/content/v2/campaign.js';
import { CAMPAIGN_ILLUSTRATIONS } from '../src/infrastructure/campaign-illustrations.js';
import { objectiveIllustrationKey, illustrationUrl } from '../src/infrastructure/illustrations.js';

test('all 72 campaign objective slots resolve local artwork without changing their content', () => {
  const before = JSON.stringify(CAMPAIGN_REGIONS), keys = [];
  for (const [id, region] of Object.entries(CAMPAIGN_REGIONS)) {
    for (const objective of [region.main, region.antagonist, ...region.encounters]) {
      const key = objectiveIllustrationKey(id, objective);
      assert.equal(key, `objective-${id}-${objective.id}`);
      assert.ok(illustrationUrl(key), key); keys.push(key);
    }
  }
  assert.equal(keys.length, 72); assert.equal(new Set(keys).size, 72);
  assert.equal(JSON.stringify(CAMPAIGN_REGIONS), before);
});

test('absent Aram and Sévra use officers for every runtime neutralised or dead variant', () => {
  const variants = [
    ['pursuer-camp', 'sevra-neutralisee', 'sevra-morte', 'campaign-officers-camp'],
    ['canaan-lands', 'sevra-neutralisee', 'sevra-morte', 'campaign-officers-lands'],
    ['canaan-liberation', 'aram-neutralise', 'aram-mort', 'campaign-officers-finale'],
  ];
  for (const [id, neutralised, dead, expected] of variants) {
    const region = CAMPAIGN_REGIONS[id], original = region.antagonist;
    const present = { ...original, title: campaignAntagonistTitle({ campaign: { facts: {} } }, region) };
    assert.equal(objectiveIllustrationKey(id, present), `objective-${id}-${original.id}`);
    for (const fact of [neutralised, dead]) {
      const objective = { ...original, title: campaignAntagonistTitle({ campaign: { facts: { [fact]: true } } }, region) };
      assert.equal(objectiveIllustrationKey(id, objective), expected);
      assert.notEqual(illustrationUrl(expected), illustrationUrl(objectiveIllustrationKey(id, present)));
      assert.equal(objectiveIllustrationKey('unrelated', objective), `objective-unrelated-${objective.id}`);
    }
  }
  const portrait = key => illustrationUrl(key);
  assert.equal(portrait('objective-sarel-flight-sevra-pursuit'), portrait('objective-pursuer-camp-pursuit-command'));
  assert.equal(portrait('objective-sarel-flight-sevra-pursuit'), portrait('objective-canaan-lands-lands-command'));
  assert.equal(portrait('objective-canaan-siege-aram-siege'), portrait('objective-canaan-liberation-occupation-command'));
});

test('75 campaign keys match the recorded local WebP provenance and deliberate aliases', () => {
  const provenance = JSON.parse(fs.readFileSync(new URL('../../design/art-direction/campagne-illustrations-livraison-2026-10-31.json', import.meta.url)));
  assert.equal(Object.keys(CAMPAIGN_ILLUSTRATIONS).length, 75);
  assert.equal(new Set(Object.values(CAMPAIGN_ILLUSTRATIONS)).size, 72);
  for (const [key, name] of Object.entries(CAMPAIGN_ILLUSTRATIONS)) {
    const p = provenance.assets.find(a => a.key === key);
    assert.ok(p, key); assert.equal(p.asset.split('/').at(-1), name);
    const data = fs.readFileSync(new URL(illustrationUrl(key)));
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', key);
    const source = p.alias ? provenance.assets.find(a => a.key === p.alias) : p;
    assert.equal(createHash('sha256').update(data).digest('hex'), source.assetSha256, key);
  }
  assert.equal(illustrationUrl('unknown'), null);
  assert.equal(objectiveIllustrationKey('marsh', { id: 'bridge' }), 'objective-marsh-bridge');
});
