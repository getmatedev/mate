import test from 'node:test';
import assert from 'node:assert/strict';
import { createCompilerState } from './compiler-state.js';
import { Matec } from '@getmate/mate';

const metadata = source => ({ schemaVersion: 1, source: { name: 'custom-component', file: null }, marker: source });
const invalidReport = { schemaVersion: 1, ok: false, diagnostics: [{
  code: 'MATE_SYNTAX_INVALID', severity: 'error', message: 'invalid source',
  range: { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } },
}] };
const runtime = {
  check: source => source === 'invalid' ? invalidReport : { schemaVersion: 1, ok: true, diagnostics: [] },
  manifest(source, name) {
    assert.equal(name, 'custom-component');
    if (source === 'invalid') throw new SyntaxError('Mate 1:1: invalid source');
    return metadata(source);
  },
  compile: (source, name) => `import { html } from 'lit'; /* ${name}: ${source} */`,
};

test('edits clear metadata immediately, then publish exact JSON for the current source', async () => {
  const states = [];
  const controller = createCompilerState({ loadCompiler: async () => runtime, onChange: state => states.push(state) });
  const first = controller.update('first', { preview: false });
  assert.deepEqual(states[0], { status: 'pending', manifest: null, json: '', error: null, codes: null, previewError: null, diagnostics: [] });
  await first;
  assert.equal(states.at(-1).status, 'ready');
  assert.deepEqual(JSON.parse(states.at(-1).json), metadata('first'));
  const second = controller.update('second', { preview: false });
  assert.equal(states.at(-1).manifest, null);
  assert.equal(states.at(-1).json, '');
  await second;
  assert.equal(states.at(-1).manifest.marker, 'second');
});

test('initial invalid source and later recovery reuse one compiler', async () => {
  const states = [];
  let loads = 0;
  const controller = createCompilerState({ loadCompiler: async () => { loads++; return runtime; }, onChange: state => states.push(state) });
  await controller.update('invalid');
  assert.equal(states.at(-1).status, 'invalid');
  assert.equal(states.at(-1).error, 'invalid source');
  assert.deepEqual(states.at(-1).diagnostics, invalidReport.diagnostics);
  assert.equal(states.at(-1).manifest, null);
  const recovery = controller.update('valid');
  assert.deepEqual(states.at(-1).diagnostics, [], 'clear errors before async work');
  await recovery;
  assert.equal(states.at(-1).status, 'ready');
  await controller.update('invalid');
  assert.equal(states.at(-1).json, '');
  assert.equal(states.at(-1).codes, null);
  await controller.update('recovered');
  assert.equal(states.at(-1).manifest.marker, 'recovered');
  assert.equal(loads, 1);
});

test('only the latest revision can publish after asynchronous compiler initialization', async () => {
  const states = [];
  let resolve;
  const compiler = new Promise(done => { resolve = done; });
  const controller = createCompilerState({ loadCompiler: () => compiler, onChange: state => states.push(state) });
  const old = controller.update('invalid');
  const newest = controller.update('latest', { preview: false });
  resolve(runtime);
  await Promise.all([old, newest]);
  assert.deepEqual(states.map(state => state.status), ['pending', 'pending', 'ready']);
  assert.equal(states.at(-1).manifest.marker, 'latest');
});

test('manifest-only updates never compile preview code', async () => {
  let compiled = false;
  let state;
  const controller = createCompilerState({
    loadCompiler: async () => ({ ...runtime, compile() { compiled = true; throw new Error('Preview must not run'); } }),
    onChange: value => { state = value; },
  });
  await controller.update('side-effectful source', { preview: false });
  assert.equal(state.status, 'ready');
  assert.equal(compiled, false);
  assert.equal(state.codes, null);
});

test('preview identities change while the manifest and displayed code identity remain stable', async () => {
  const states = [];
  let count = 0;
  const controller = createCompilerState({ loadCompiler: async () => runtime, onChange: value => states.push(value), nextPreviewName: () => `preview-${++count}` });
  await controller.update('valid');
  const first = states.at(-1);
  await controller.update('valid');
  const second = states.at(-1);
  assert.deepEqual(first.manifest, second.manifest);
  assert.equal(second.codes.current.componentName, 'custom-component');
  assert.notEqual(first.codes.timestamped.componentName, second.codes.timestamped.componentName);
  assert.match(second.codes.current.webComponentCode, /https:\/\/esm.sh\/lit/);
});

test('preview failure does not discard a valid source manifest', async () => {
  let state;
  const controller = createCompilerState({ loadCompiler: async () => ({ ...runtime, compile() { throw new Error('Preview unavailable'); } }), onChange: value => { state = value; } });
  await controller.update('valid');
  assert.equal(state.status, 'ready');
  assert.deepEqual(state.manifest, metadata('valid'));
  assert.equal(state.previewError, 'Preview unavailable');
  assert.equal(state.codes, null);
});

test('initialization can retry after failure without leaking a stale result', async () => {
  let loads = 0;
  let state;
  const controller = createCompilerState({ loadCompiler: async () => { if (++loads === 1) throw new Error('Load failed'); return runtime; }, onChange: value => { state = value; } });
  await controller.update('valid');
  assert.equal(state.status, 'invalid');
  assert.equal(state.error, 'Load failed');
  await controller.update('valid');
  assert.equal(state.status, 'ready');
  assert.equal(loads, 2);
});

test('unsupported schema and disposed instances never publish misleading facts', async () => {
  const states = [];
  const controller = createCompilerState({ loadCompiler: async () => ({ ...runtime, manifest: () => ({ schemaVersion: 2 }) }), onChange: state => states.push(state) });
  await controller.update('valid');
  assert.equal(states.at(-1).status, 'invalid');
  assert.match(states.at(-1).error, /schema/);
  const pending = controller.update('valid');
  controller.dispose();
  const length = states.length;
  await pending;
  await controller.update('later');
  assert.equal(states.length, length);
});

test('checker failures keep exact codes/ranges and never attempt metadata or preview generation', async () => {
  let state;
  const controller = createCompilerState({
    loadCompiler: async () => ({
      ...runtime,
      manifest() { assert.fail('invalid source must not reach manifest'); },
      compile() { assert.fail('invalid source must not reach preview'); },
    }),
    onChange: value => { state = value; },
  });
  await controller.update('invalid');
  assert.equal(state.status, 'invalid');
  assert.deepEqual(state.diagnostics, invalidReport.diagnostics);
  assert.equal(state.json, '');
  assert.equal(state.codes, null);
});

test('unsupported checking schemas and operational failures do not fabricate compiler errors', async () => {
  for (const check of [() => ({ schemaVersion: 2 }), () => { throw new Error('Checker unavailable'); }]) {
    let state;
    const controller = createCompilerState({ loadCompiler: async () => ({ ...runtime, check }), onChange: value => { state = value; } });
    await controller.update('valid');
    assert.equal(state.status, 'invalid');
    assert.match(state.error, /schema|Checker unavailable/);
    assert.deepEqual(state.diagnostics, []);
    assert.equal(state.manifest, null);
  }
});

test('real source diagnostics match check() through Unicode, missing input and recovery', async () => {
  const compiler = await Matec();
  let state;
  const controller = createCompilerState({ loadCompiler: async () => compiler, onChange: value => { state = value; } });
  for (const source of [
    'let { value } = props()\r\n<button data-label="👋" onclick={value++}>{value}</button>',
    '', '<p>\0</p>', '<p>Recovered</p>',
  ]) {
    await controller.update(source, { preview: false });
    const report = compiler.check(source);
    assert.deepEqual(state.diagnostics, report.diagnostics);
    assert.equal(state.status, report.ok ? 'ready' : 'invalid');
  }
});
