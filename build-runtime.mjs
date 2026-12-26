// Runtime JS is distributed as native ESM, exactly as authored. No bundling.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const mode = process.argv[2] ?? '--check';
assert.ok(['--check', '--write', '--pack'].includes(mode));
const {version} = JSON.parse(readFileSync('source.json'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const modules = {
  'ambient-clock.js': 'packages/motion/ambient-clock.js',
  'frames.js': 'packages/motion/frames.js',
  'fullscreen.js': 'packages/primitives/fullscreen.js'
};
const files = {};
const assets = {};
for (const [name, path] of Object.entries(modules)) {
  const bytes = readFileSync(path);
  files[name] = bytes;
  assets[name] = {path, bytes:bytes.length, sha256:sha(bytes)};
}
const descriptor = {
  schema:1, name:'vivia-ui', version,
  reader:'847009dacf6ce0f6b62d91cb88ee396e2aa33dd6', assets
};
const manifest = Buffer.from(JSON.stringify(descriptor,null,2)+'\n');
if (mode === '--write') writeFileSync('runtime.json',manifest);
else assert.deepEqual(readFileSync('runtime.json'),manifest,'stale runtime.json');

if (mode === '--pack') {
  const out = process.argv[3];
  assert.ok(out,'supply an unused release directory');
  mkdirSync(out);
  files['runtime.json'] = manifest;
  for (const name of ['interface.css','manifest.json']) files[name] = readFileSync('packages/tokens/'+name);
  const sums = Object.entries(files).map(([name,bytes])=>sha(bytes)+'  '+name+'\n').join('');
  for (const [name,bytes] of Object.entries(files)) writeFileSync(join(out,name),bytes);
  writeFileSync(join(out,'SHA256SUMS'),sums);
}
console.log(version,mode,'runtime.json',sha(manifest));
