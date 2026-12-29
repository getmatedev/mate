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

test('WASM returns actionable props diagnostics without aborting the compiler', async () => {
  const runtime = await Matec();
  for (const source of [
    'let { count } = props()\n<button onclick={count++}>Bad</button>',
    'let { count: renamed } = props()\n<p>Bad</p>',
    'let { count }: Props = props()\n<p>Bad</p>',
  ]) {
    assert.throws(() => runtime.compile(source, 'invalid-props'), { name: 'SyntaxError', message: /Mate \d+:\d+:/ });
  }
  const output = runtime.compile('let { count = 0 } = props()\n<p>{count}</p>', 'valid-props');
  assert.ok(output.includes('${this.count}'));
});
