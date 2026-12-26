import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
// Reader stores this historical line verbatim. manifest.json identifies the actual input.
const header = '/* Vendored from vivia Design System 0.2.0, fbf37d8eac2874da4be4bc2165b1e512725a2dbc, tokens/design-tokens.json (interface scope only). */';
export function generate(input, source) {
  const { version, designSystem, compatibility } = source;
  assert.match(version, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
  assert.equal(sha(input), designSystem.sha256, 'unexpected vds.css');
  const declarations = input.toString('utf8').split('\n')
    .filter(line => /^  --vds-interface-/.test(line));
  const names = declarations.map(line => {
    const match = /^  (--vds-interface-[\w-]+): [^;{}]+;$/.exec(line);
    assert.ok(match, 'unsupported CSS declaration');
    return match[1];
  });
  assert.equal(names.length, compatibility.variables, 'variable count');
  assert.equal(new Set(names).size, names.length, 'duplicate names');
  const css = [header, ':root {', ...declarations, '}', ''].join('\n');
  assert.equal(sha(css), compatibility.sha256, 'Reader bytes changed');
  const manifest = JSON.stringify({
    schema: 1, name: 'vivia-ui', version, designSystem, compatibility,
    file: 'interface.css', bytes: Buffer.byteLength(css), sha256: sha(css)
  }, null, 2) + '\n';
  return {
    'interface.css': css, 'manifest.json': manifest,
    'SHA256SUMS': sha(css)+'  interface.css\n'+sha(manifest)+'  manifest.json\n'
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const mode = process.argv[2] ?? '--check';
  assert.ok(['--check','--write'].includes(mode));
  const source = JSON.parse(readFileSync('source.json'));
  const files = generate(readFileSync('vendor/vds.css'), source);
  if (mode === '--write') mkdirSync('packages/tokens', {recursive:true});
  for (const [file, contents] of Object.entries(files)) {
    const path = 'packages/tokens/'+file;
    if (mode === '--write') writeFileSync(path,contents);
    else assert.deepEqual(readFileSync(path), Buffer.from(contents), 'stale '+file);
  }
  console.log('vivia-ui',source.version,mode,sha(files['interface.css']));
}
