import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { generate } from './build.mjs';
const src = JSON.parse(readFileSync('source.json'));
const input = readFileSync('vendor/vds.css','utf8');
const sha = s => createHash('sha256').update(s).digest('hex');
function repin(css) {
  return {...src,designSystem:{...src.designSystem,sha256:sha(css)}};
}
test('published files match deterministic build and the frozen Reader contract',()=>{
  const files = generate(input, src);
  for (const [path,data] of Object.entries(files)) {
    assert.equal(data,readFileSync('packages/tokens/'+path,'utf8'));
  }
  const css = files['interface.css'];
  assert.equal(sha(css),'9ea41b0e3a7eca4f9720f5bb2eef11110aa85cf9ee4d567f02bb7893c7e05a8b');
  assert.equal(css.match(/^  --vds-interface-/gm).length,44);
  assert.doesNotMatch(css,/@import|url\(|--vds-editorial-|data-brand/);
});
test('unverified upstream bytes are rejected',()=>{
  assert.throws(()=>generate(input+' ',src),/unexpected vds.css/);
});
test('a repinned source cannot silently drop or duplicate names or change values',()=>{
  const name='--vds-interface-radius-input';
  for(const [next, reason] of [['--other',/variable count/],['--vds-interface-radius-tab',/duplicate names/],[name+'X',/Reader bytes changed/]]){
    const changed=input.replace(name,next);
    assert.throws(()=>generate(changed,repin(changed)),reason);
  }
  const changed=input.replace(name+': 8px;',name+': 9px;');
  assert.throws(()=>generate(changed,repin(changed)),/Reader bytes changed/);
});
