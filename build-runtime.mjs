// Runtime JS is distributed as native ESM, exactly as authored. No bundling.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const mode = process.argv[2] ?? '--check';
assert.ok(['--check', '--write', '--pack'].includes(mode));
const {version,designSystem} = JSON.parse(readFileSync('source.json'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const files = {};
function describe(target, sources, paths) {
  const assets = {};
  for (const [name, path] of Object.entries(paths)) {
    assert.ok(!Object.hasOwn(files,name),'duplicate release asset: '+name);
    const bytes = readFileSync(path);
    files[name] = bytes;
    assets[name] = {path, bytes:bytes.length, sha256:sha(bytes)};
  }
  const descriptor = {schema:1, name:'vivia-ui', version, ...sources, assets};
  const manifest = Buffer.from(JSON.stringify(descriptor,null,2)+'\n');
  if (mode === '--write') writeFileSync(target,manifest);
  else assert.deepEqual(readFileSync(target),manifest,'stale '+target);
  files[target] = manifest;
  console.log(version,mode,target,sha(manifest));
}

describe('runtime.json', {reader:'847009dacf6ce0f6b62d91cb88ee396e2aa33dd6'}, {
  'ambient-clock.js': 'packages/motion/ambient-clock.js',
  'frames.js': 'packages/motion/frames.js',
  'fullscreen.js': 'packages/primitives/fullscreen.js'
});
describe('controls.json', {
  reader:'876cce524c90bb0e578a0f8c34dabb8d657f34db',
  designSystem:designSystem.commit
}, {
  'control.js': 'packages/interface/control.js',
  'control.css': 'packages/interface/control.css',
  'controls.css': 'packages/styles/src/controls.css'
});

if (mode === '--pack') {
  const out = process.argv[3];
  assert.ok(out,'supply an unused release directory');
  mkdirSync(out);
  for (const name of ['interface.css','manifest.json']) files[name] = readFileSync('packages/tokens/'+name);
  // A local file can exercise the same controls without a web server or a CDN.
  let example = readFileSync('examples/controls.html','utf8');
  for (const name of ['control.css','controls.css','control.js']) {
    const path = '../'+JSON.parse(files['controls.json']).assets[name].path;
    const js = name.endsWith('.js');
    const marker = js ? "import {control, setIcon} from '"+path+"'"
      : '<link rel="stylesheet" href="'+path+'">';
    assert.equal(example.split(marker).length,2,'missing or repeated demo reference: '+path);
    example = example.replace(marker,()=>js ? files[name].toString() : '<style data-ui>'+files[name]+'</style>');
  }
  files['controls-demo.html'] = Buffer.from(example);
  const sums = Object.entries(files).map(([name,bytes])=>sha(bytes)+'  '+name+'\n').join('');
  for (const [name,bytes] of Object.entries(files)) writeFileSync(join(out,name),bytes);
  writeFileSync(join(out,'SHA256SUMS'),sums);
}
