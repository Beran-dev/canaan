import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { base, catalog } from './illustration-catalog.mjs';
const dir = path.join(base,'work/illustrations');
const records = [
  ...JSON.parse(fs.readFileSync(path.join(dir,'initial-prompts.json'),'utf8')),
  ...fs.readFileSync(path.join(dir,'generated.jsonl'),'utf8').trim().split(/\r?\n/).map(JSON.parse),
];
const entries = catalog.map(c=>{
  const record=records.findLast(r=>r.key===c.key);
  assert.ok(record?.prompt&&record?.source,c.key);
  const file='app/public/assets/illustrations/'+c.key+'.webp';
  const bytes=fs.readFileSync(path.join(base,'../',file));
  return {key:c.key,name:c.name,kind:c.kind,file,tool:'image_gen.imagegen',...(record.revision?{revision:record.revision}:{}),prompt:record.prompt,generatedSource:record.source,sha256:createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length};
});
assert.equal(new Set(entries.map(c=>c.key)).size,121);
fs.writeFileSync(path.join(base,'../design/art-direction/illustrations-2026-10-26.json'),JSON.stringify({date:'2026-10-26',direction:'Le bronze et le sel',tool:'Built-in image_gen, no CLI/API fallback',entries},null,2));
console.log(`${entries.length} prompts and source references published`);
