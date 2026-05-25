import assert from 'node:assert/strict';
import test from 'node:test';

import { Matec, version } from '../dist/artifacts/wasm/index.js';

test('Mate runtime exposes package version', () => {
  assert.equal(typeof version, 'string');
  assert.ok(version.length > 0);
});

test('Mate runtime compiles a simple template', async () => {
  const runtime = await Matec();

  assert.equal(typeof runtime.compile, 'function');

  const output = runtime.compile('<h1>Hello</h1>', 'hello-world');
  assert.equal(typeof output, 'string');
  assert.ok(output.length > 0);
  assert.ok(output.includes('hello-world'));
});
