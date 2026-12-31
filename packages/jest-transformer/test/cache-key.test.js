import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createCacheKey } from '../cache-key.js';

test('recompiled WASM invalidates unchanged Mate source', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'mate-jest-cache-'));
  const wasm = path.join(root, 'matec.wasm');
  const options = { configString: '{}', instrument: false, supportsStaticESM: true };
  try {
    writeFileSync(wasm, 'compiler-one');
    const first = createCacheKey('<p>Hello</p>', 'hello.mate', options, [wasm]);
    assert.equal(createCacheKey('<p>Hello</p>', 'hello.mate', options, [wasm]), first);
    writeFileSync(wasm, 'compiler-two');
    assert.notEqual(createCacheKey('<p>Hello</p>', 'hello.mate', options, [wasm]), first);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('source, module path and transform options participate in caching', () => {
  const options = { configString: '{}', instrument: false, supportsStaticESM: true };
  const first = createCacheKey('<p>A</p>', 'first.mate', options, []);
  assert.notEqual(createCacheKey('<p>B</p>', 'first.mate', options, []), first);
  assert.notEqual(createCacheKey('<p>A</p>', 'second.mate', options, []), first);
  assert.notEqual(createCacheKey('<p>A</p>', 'first.mate', { ...options, instrument: true }, []), first);
  assert.notEqual(createCacheKey('<p>A</p>', 'first.mate', { ...options, configString: '{"changed":true}' }, []), first);
});
