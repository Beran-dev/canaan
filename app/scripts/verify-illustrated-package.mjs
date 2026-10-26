import * as asar from '../node_modules/@electron/asar/lib/asar.js';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { base, catalog } from './illustration-catalog.mjs';
const version=process.env.CANAAN_ART_VERSION||'0.3.0';
const archive=path.join(base,process.env.CANAAN_ART_RELEASE||'out/illustrated-0.3.0','Canaan-win32-x64/resources/app.asar');
const out=process.env.CANAAN_ART_DESKTOP_OUT?path.resolve(process.env.CANAAN_ART_DESKTOP_OUT):path.join(base,'work/illustrations/desktop');
const hash=b=>createHash('sha256').update(b).digest('hex');
const extract=name=>asar.extractFile(archive,name.split('/').join(path.sep));
const entries=asar.listPackage(archive).map(n=>n.replaceAll('\\','/'));
for(const c of catalog) {
  const name='public/assets/illustrations/'+c.key+'.webp';
  assert.equal(hash(extract(name)),hash(fs.readFileSync(path.join(base,name))),name);
}
for(const name of ['src/infrastructure/illustration-manifest.js','src/infrastructure/illustrations.js','src/ui/styles/illustrations.css','src/ui/v2/TokenFace.js','src/ui/v2/RegionBoard.js','src/ui/v2/RegionResources.js','src/ui/v2/CardChoices.js','src/ui/v2/V2App.js','src/ui/v2/RewardIcons.js','src/ui/v2/JourneyScreens.js']) assert.equal(hash(extract(name)),hash(fs.readFileSync(path.join(base,name))),name);
let fonts=0;
if(fs.existsSync(path.join(base,'public/assets/fonts/SOURCES.json'))) {
  const sources=JSON.parse(fs.readFileSync(path.join(base,'public/assets/fonts/SOURCES.json'),'utf8').replace(/^\uFEFF/,''));
  for(const f of sources){const name='public/assets/fonts/'+f.file;assert.equal(hash(extract(name)),f.sha256,name);if(name.endsWith('.ttf'))fonts++;}
  for(const name of ['src/ui/styles/typography.css','src/ui/styles/resource-parchment.css','src/ui/styles/index.css','index.html'])assert.equal(hash(extract(name)),hash(fs.readFileSync(path.join(base,name))),name);
}
assert.equal(JSON.parse(extract('package.json')).version,version);
assert.ok(!entries.some(n=>/^\/(work|tests|scripts|node_modules|out)(\/|$)/.test(n)));
assert.ok(!entries.some(n=>n.startsWith('/public/assets/illustrations/')&&n.endsWith('.png')));
const result={version,entries:entries.length,illustrations:catalog.length,fonts,artAndSourceBytesMatch:true,developmentFilesExcluded:true,originalPngExcluded:true,asarSha256:hash(fs.readFileSync(archive))};
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'package.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify(result));
