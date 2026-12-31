import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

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

test('WASM compiles actual shadow directives and preserves authored error locations', async () => {
  const runtime = await Matec();
  for (const mode of ['none', 'open', 'closed']) {
    const source = `<!-- mate:shadow=${mode} -->\nlet { count = 0 } = props()\n<p>{count}</p>`;
    const output = runtime.compile(source, `wasm-shadow-${mode}`);
    assert.ok(output.includes('${this.count}'));
    assert.doesNotMatch(output, /<!-- mate:shadow=/);
    if (mode === 'none') {
      assert.ok(output.includes('createRenderRoot()'));
    } else {
      assert.ok(output.includes(`static shadowRootOptions = { mode: '${mode}' };`));
    }
  }
  assert.throws(() => runtime.compile(
    '<!-- mate:shadow=open -->\nlet { count } = props()\n<button onclick={count++}>Bad</button>', 'readonly-shadow'
  ), { name: 'SyntaxError', message: /^Mate 3:18: prop 'count' is read-only/ });
  assert.throws(() => runtime.compile('<!-- mate:shadow=invalid -->\n<p>Bad</p>', 'invalid-shadow'), {
    name: 'SyntaxError', message: /^Mate 1:1: unsupported shadow mode/,
  });
  assert.ok(runtime.compile('<p>Hello</p>', 'after-shadow-error').includes('createRenderRoot()'));
});

test('WASM compiles the unchanged canonical starter including its attributed roots', async () => {
  const runtime = await Matec();
  for (const name of ['app', 'counter']) {
    const source = readFileSync(new URL(`../../mate/templates/default/src/${name}.mate`, import.meta.url), 'utf8');
    const output = runtime.compile(source, name);
    assert.ok(output.includes(`customElements.define('m-${name}'`));
    if (name === 'app') assert.ok(output.includes('<m-counter></m-counter>'));
    else assert.ok(output.includes('${this.count}'));
  }
});

test('WASM exposes source analysis including incomplete input without executing JavaScript', async () => {
  const runtime = await Matec();
  const source = "const untouched = (() => { throw new Error('must not execute'); })()\n{#snippet heading(name)}<h2>{name}</h2>{/snippet}<main>{@render heading('Ana')}</main>";
  const analysis = runtime.analyze(source);
  assert.equal(analysis.schemaVersion, 1);
  assert.deepEqual(analysis.diagnostics, []);
  assert.deepEqual(analysis.symbols.find(symbol => symbol.name === 'heading').parameters, ['name']);
  assert.equal(analysis.renders[0].argumentCount, 1);
  for (const incomplete of ['<main>{@render', '{#snippet heading(name)}<h2>{name}</h2>{/snippet}<main>{@render hea']) {
    assert.ok(runtime.analyze(incomplete).diagnostics.length > 0);
  }
  assert.ok(runtime.compile('<p>After analysis</p>', 'after-analysis').includes('after-analysis'));
});

test('native and WASM snippet output agree and diagnostics preserve the last valid file', async () => {
  const runtime = await Matec();
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-snippet-parity-'));
  const input = path.join(directory, 'snippet-parity.mate');
  const output = path.join(directory, 'snippet-parity.js');
  const cli = fileURLToPath(new URL('../dist/bin/matec.js', import.meta.url));
  const source = "let prefix = 'Owner'\n{#snippet row(html)}<p>{prefix}:{html}</p>{/snippet}<main>{@render row('Value')}{@render row?.(...['Optional'])}</main>";
  try {
    writeFileSync(input, source);
    const compiled = spawnSync('node', [cli, input, '--output', output], { encoding: 'utf8' });
    assert.equal(compiled.status, 0, compiled.stderr);
    assert.equal(readFileSync(output, 'utf8'), runtime.compile(source, 'snippet-parity'));
    writeFileSync(input, '{#snippet row(value)}<button onclick={value++}>Bad</button>{/snippet}<p />');
    const invalid = spawnSync('node', [cli, input, '--output', output], { encoding: 'utf8' });
    assert.notEqual(invalid.status, 0);
    assert.match(invalid.stderr, /snippet parameter.*read-only/);
    assert.throws(() => runtime.compile(readFileSync(input, 'utf8'), 'snippet-parity'), /snippet parameter.*read-only/);
    assert.equal(readFileSync(output, 'utf8'), runtime.compile(source, 'snippet-parity'));
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
