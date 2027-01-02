import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, mkdtempSync, writeFileSync, rmSync, existsSync, cpSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { Matec, version } from '../dist/artifacts/wasm/index.js';
import { detectTarget } from '../../mate/bin/runtime-delegate.js';
import { verifyProjectChecks } from '../../../tests/public-install/project-checks.js';
import { verifyGraphChecks } from '../../../tests/public-install/graph-checks.js';
import { verifyBundledSkills } from '../../../tests/public-install/skills-checks.js';
import { verifyRepairPlans } from '../../../tests/public-install/repair-checks.js';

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

test('manifest JSON agrees across WASM, native CLI and the packaged mate facade', async () => {
  const runtime = await Matec();
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-manifest-parity-'));
  const input = path.join(directory, 'manifest-card.mate');
  const output = path.join(directory, 'metadata.json');
  const cli = fileURLToPath(new URL('../dist/bin/matec.js', import.meta.url));
  const facadeRoot = path.join(directory, 'mate');
  const facade = path.join(facadeRoot, 'bin/mate.js');
  const source = "<!-- mate:shadow=closed -->\nimport Card from './unresolved-card.mate'\nconst never = (() => { throw new Error('must not execute') })()\nconst greeting = '👋'; let { имя = 'Ada', children } = props()\n{#snippet heading(value)}<h2>{value}</h2>{/snippet}<Card>{@render heading(имя)}{@render children?.()}</Card>";
  try {
    writeFileSync(input, source);
    const expected = runtime.manifest(source, 'manifest-card', input);
    assert.equal(expected.schemaVersion, 1);
    assert.equal(expected.component.shadow, 'closed');
    assert.deepEqual(expected.publicApi.props.map(prop => prop.name), ['имя', 'children']);
    assert.equal(expected.publicApi.emittedEvents, null);
    assert.equal(expected.state[0].initializer.typeHint.kind, 'unknown');
    const native = spawnSync(process.execPath, [cli, input, '--manifest'], { encoding: 'utf8' });
    assert.equal(native.status, 0, native.stderr);
    assert.deepEqual(JSON.parse(native.stdout), expected);
    assert.equal(existsSync(input.replace(/\.mate$/, '.js')), false);

    // Exercise the shipped facade with the freshly built native artifact, isolated
    // from any stale workspace vendor binary or installed registry version.
    cpSync(new URL('../../mate/bin', import.meta.url), path.join(facadeRoot, 'bin'), { recursive: true });
    cpSync(new URL('../../mate/package.json', import.meta.url), path.join(facadeRoot, 'package.json'));
    const nativeName = process.platform === 'win32' ? 'matec.exe' : 'matec';
    const vendor = path.join('vendor', detectTarget(), nativeName);
    mkdirSync(path.dirname(path.join(facadeRoot, vendor)), { recursive: true });
    cpSync(fileURLToPath(new URL(`../dist/artifacts/${vendor.replaceAll('\\', '/')}`, import.meta.url)), path.join(facadeRoot, vendor));
    const saved = spawnSync(process.execPath, [facade, 'manifest', input, '--output', output], { encoding: 'utf8' });
    assert.equal(saved.status, 0, saved.stderr);
    assert.equal(saved.stdout, '');
    assert.deepEqual(JSON.parse(readFileSync(output, 'utf8')), expected);
    const stdout = spawnSync(process.execPath, [facade, 'manifest', input], { encoding: 'utf8' });
    assert.equal(stdout.status, 0, stdout.stderr);
    assert.deepEqual(JSON.parse(stdout.stdout), expected);
    const compiled = spawnSync(process.execPath, [facade, input], { encoding: 'utf8' });
    assert.equal(compiled.status, 0, compiled.stderr);
    assert.equal(readFileSync(input.replace(/\.mate$/, '.js'), 'utf8'), runtime.compile(source, 'manifest-card'));
    writeFileSync(input, 'let { count } = props()\n<button onclick={count++}>Bad</button>');
    const failed = spawnSync(process.execPath, [facade, 'manifest', input, '--output', output], { encoding: 'utf8' });
    assert.notEqual(failed.status, 0);
    assert.equal(failed.stdout, '');
    assert.match(failed.stderr, /read-only/);
    assert.deepEqual(JSON.parse(readFileSync(output, 'utf8')), expected);
    const checked = spawnSync(process.execPath, [facade, input, '--check', '--json'], { encoding: 'utf8' });
    assert.equal(checked.status, 1);
    assert.equal(checked.stderr, '');
    assert.deepEqual(JSON.parse(checked.stdout), runtime.check(readFileSync(input, 'utf8'), input));
    writeFileSync(input, source);
    const validCheck = spawnSync(process.execPath, [facade, input, '--check', '--json'], { encoding: 'utf8' });
    assert.equal(validCheck.status, 0, validCheck.stderr);
    assert.equal(JSON.parse(validCheck.stdout).ok, true);
    const missing = spawnSync(process.execPath, [facade, path.join(directory, 'missing.mate'), '--check', '--json'], { encoding: 'utf8' });
    assert.equal(missing.status, 2);
    assert.equal(JSON.parse(missing.stdout).diagnostics[0].code, 'MATE_IO_READ');
    assert.equal(readFileSync(input.replace(/\.mate$/, '.js'), 'utf8'), runtime.compile(source, 'manifest-card'));
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('manifest rejects invalid inputs without executing JavaScript or poisoning the WASM instance', async () => {
  const runtime = await Matec();
  for (const source of ['{#snippet row()}', '<main>{@render missing()}</main>', '<!-- mate:shadow=invalid -->\n<p />']) {
    assert.throws(() => runtime.manifest(source, 'invalid'), { name: 'SyntaxError', message: /^Mate \d+:\d+:/ });
  }
  for (const args of [['<p>\0</p>', 'valid'], ['<p />', 'nul\0name'], ['<p />', 'valid', 'bad\0file']]) {
    assert.throws(() => runtime.manifest(...args), { name: 'SyntaxError', message: /NUL/ });
  }
  for (const args of [[null, 'valid'], ['<p />'], ['<p />', 'valid', {}]]) {
    assert.throws(() => runtime.manifest(...args), TypeError);
  }
  assert.equal(runtime.manifest('<p />', 'valid').source.file, null);
  assert.equal(runtime.manifest('<p />', 'valid', null).source.file, null);
  assert.equal(runtime.manifest('<p />', 'valid', '').source.file, '');
  assert.ok(runtime.analyze('{#snippet row()}').diagnostics.length > 0);
  assert.ok(runtime.compile('<p>After manifest</p>', 'after-manifest').includes('after-manifest'));
});

test('check has identical native/WASM reports and preserves source/output files', async () => {
  const runtime = await Matec();
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-check-parity-'));
  const input = path.join(directory, 'card with spaces.mate');
  const output = path.join(directory, 'card with spaces.js');
  const cli = fileURLToPath(new URL('../dist/bin/matec.js', import.meta.url));
  try {
    writeFileSync(output, 'last valid output');
    for (const [source, expectedCode] of [
      ["import Card from './not-resolved.mate'\nconst value = (() => { throw new Error('must not execute') })()\n<Card />", null],
      ['let { value } = props()\n<button data-label="👋" onclick={value++}>{value}</button>', 'MATE_PROP_READONLY'],
      ['{#snippet row(value)}<p>{value}</p>{/snippet}<main>{@render row()}</main>', 'MATE_RENDER_ARITY'],
      ['<!-- mate:shadow=invalid -->\n<p />', 'MATE_SHADOW_MODE'],
      ['', 'MATE_SYNTAX_INVALID'],
      ["const emoji = '👋'\n<p>\0</p>", 'MATE_SOURCE_NUL'],
    ]) {
      writeFileSync(input, source);
      const expected = runtime.check(source, input);
      assert.equal(expected.schemaVersion, 1);
      assert.equal(expected.ok, expectedCode === null);
      if (expectedCode) assert.equal(expected.diagnostics[0].code, expectedCode);
      const native = spawnSync(process.execPath, [cli, input, '--check', '--json'], { encoding: 'utf8' });
      assert.equal(native.status, expectedCode ? 1 : 0, native.stderr);
      assert.equal(native.stderr, '');
      assert.deepEqual(JSON.parse(native.stdout), expected);
      assert.equal(readFileSync(input, 'utf8'), source);
      assert.equal(readFileSync(output, 'utf8'), 'last valid output');
    }
    assert.equal(runtime.check('<p />').source.file, null);
    assert.equal(runtime.check('<p />', null).source.file, null);
    assert.equal(runtime.check('<p />', '').source.file, '');
    assert.equal(runtime.check('<p />', 'bad\0file').diagnostics[0].code, 'MATE_INPUT_FILE');
    for (const args of [[null], [42], ['<p />', {}]]) assert.throws(() => runtime.check(...args), TypeError);
    for (let index = 0; index < 50; index++) {
      assert.equal(runtime.check('<p>\0</p>').diagnostics[0].code, 'MATE_SOURCE_NUL');
      assert.equal(runtime.check('<p />').ok, true);
    }
    assert.ok(runtime.analyze('{#snippet row()}').diagnostics.length > 0);
    assert.equal(runtime.manifest('<p />', 'valid').schemaVersion, 1);
    assert.ok(runtime.compile('<p>After check</p>', 'after-check').includes('after-check'));
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('directory checks agree across the native launcher and isolated facade with WASM per-file parity', async () => {
  const runtime = await Matec();
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-project-parity-'));
  const project = path.join(directory, 'project with spaces');
  const cli = fileURLToPath(new URL('../dist/bin/matec.js', import.meta.url));
  const facadeRoot = path.join(directory, 'mate');
  const facade = path.join(facadeRoot, 'bin/mate.js');
  const sources = [
    ['src/valid.mate', "import Card from './not-resolved.mate'\nconst never = (() => { throw new Error('must not execute') })()\n<Card />"],
    ['unicode/readonly.mate', 'let { value } = props()\r\n<button data-label="👋" onclick={value++}>{value}</button>'],
    ['other/empty.mate', ''],
  ];
  const invoke = (entry, extra = []) => spawnSync(process.execPath,
    [entry, project, '--check', '--json', '--exclude', 'skip', ...extra], { encoding: 'utf8' });
  try {
    for (const [file, source] of [...sources, ['dist/ignored.mate', 'invalid'], ['skip/ignored.mate', 'invalid']]) {
      mkdirSync(path.dirname(path.join(project, file)), { recursive: true });
      writeFileSync(path.join(project, file), source);
    }
    writeFileSync(path.join(project, 'src/valid.js'), 'last valid output');
    cpSync(new URL('../../mate/bin', import.meta.url), path.join(facadeRoot, 'bin'), { recursive: true });
    cpSync(new URL('../../mate/package.json', import.meta.url), path.join(facadeRoot, 'package.json'));
    const nativeName = process.platform === 'win32' ? 'matec.exe' : 'matec';
    const vendor = path.join('vendor', detectTarget(), nativeName);
    mkdirSync(path.dirname(path.join(facadeRoot, vendor)), { recursive: true });
    cpSync(fileURLToPath(new URL(`../dist/artifacts/${vendor.replaceAll('\\', '/')}`, import.meta.url)), path.join(facadeRoot, vendor));
    const expected = { schemaVersion: 1, kind: 'project', source: { directory: project }, ok: false,
      files: sources.toSorted(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([file, source]) => runtime.check(source, file)), diagnostics: [] };
    for (const entry of [cli, facade]) {
      const result = invoke(entry);
      assert.equal(result.status, 1, result.stderr);
      assert.equal(result.stderr, '');
      assert.deepEqual(JSON.parse(result.stdout), expected);
    }
    writeFileSync(path.join(project, '.bad.mate'), Buffer.from([0xff]));
    const nativeRead = invoke(cli);
    const facadeRead = invoke(facade);
    assert.equal(nativeRead.status, 2);
    assert.equal(facadeRead.status, 2);
    assert.equal(nativeRead.stderr, '');
    assert.equal(facadeRead.stderr, '');
    assert.deepEqual(JSON.parse(nativeRead.stdout), JSON.parse(facadeRead.stdout));
    assert.equal(JSON.parse(nativeRead.stdout).files[0].diagnostics[0].code, 'MATE_IO_READ');
    for (const entry of [cli, facade]) {
      const result = invoke(entry, ['--exclude', 'other', '--exclude', 'unicode', '--exclude', '.bad.mate']);
      assert.equal(result.status, 0, result.stderr);
      const report = JSON.parse(result.stdout);
      assert.equal(report.ok, true);
      assert.deepEqual(report.files, [runtime.check(sources[0][1], sources[0][0])]);
    }
    for (const [file, source] of sources) assert.equal(readFileSync(path.join(project, file), 'utf8'), source);
    assert.equal(readFileSync(path.join(project, 'src/valid.js'), 'utf8'), 'last valid output');
    assert.equal(existsSync(path.join(project, 'unicode/readonly.js')), false);
    // Run the same black-box probe required of released native targets in CI.
    for (const entry of [cli, facade]) {
      assert.equal(verifyProjectChecks({ command: process.execPath, args: [entry], root: directory, checkSource: runtime.check }).status, 'passed');
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('graph reports and fingerprints agree across native, Node/WASM and the isolated facade', async () => {
  const runtime = await Matec();
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-graph-parity-'));
  const input = path.join(directory, 'graph with spaces.mate');
  const cli = fileURLToPath(new URL('../dist/bin/matec.js', import.meta.url));
  const facadeRoot = path.join(directory, 'mate');
  const facade = path.join(facadeRoot, 'bin/mate.js');
  const source = "import Card from './unresolved.mate'\nconst greeting = '👋'\nlet { имя = 'Ada', children } = props()\n{#snippet row(value)}<p>{value} {имя}</p>{/snippet}\n<Card>{@render row(greeting)}{@render children?.()}</Card>";
  try {
    cpSync(new URL('../../mate/bin', import.meta.url), path.join(facadeRoot, 'bin'), { recursive: true });
    cpSync(new URL('../../mate/package.json', import.meta.url), path.join(facadeRoot, 'package.json'));
    const nativeName = process.platform === 'win32' ? 'matec.exe' : 'matec';
    const vendor = path.join('vendor', detectTarget(), nativeName);
    mkdirSync(path.dirname(path.join(facadeRoot, vendor)), { recursive: true });
    cpSync(fileURLToPath(new URL(`../dist/artifacts/${vendor.replaceAll('\\', '/')}`, import.meta.url)), path.join(facadeRoot, vendor));
    for (const value of [source, source.replaceAll('\n', '\r\n'), '<p />', '{#snippet broken()}', '<p>\0</p>']) {
      writeFileSync(input, value);
      const expected = runtime.graph(value, input);
      assert.equal(expected.source.hash, `sha256:${createHash('sha256').update(value).digest('hex')}`);
      assert.deepEqual(expected.diagnostics, runtime.check(value, input).diagnostics);
      for (const entry of [cli, facade]) {
        const result = spawnSync(process.execPath, [entry, input, '--graph', '--json'], { encoding: 'utf8' });
        assert.equal(result.status, expected.ok ? 0 : 1, result.stderr);
        assert.equal(result.stderr, '');
        assert.deepEqual(JSON.parse(result.stdout), expected);
      }
      assert.equal(readFileSync(input, 'utf8'), value);
      assert.equal(existsSync(input.replace(/\.mate$/, '.js')), false);
    }
    const result = runtime.graph(source);
    const facts = JSON.stringify({ nodes: result.graph.nodes, edges: result.graph.edges });
    const hash = createHash('sha256').update('mate.component-graph.v1\0').update(result.source.hash).update('\0').update(facts).digest('hex');
    assert.equal(result.graph.hash, `sha256:${hash}`);
    assert.deepEqual(runtime.graph(source, '').graph, result.graph);
    for (const entry of [cli, facade]) {
      assert.equal(verifyGraphChecks({ command: process.execPath, args: [entry], root: directory,
        graphSource: runtime.graph, checkSource: runtime.check }).status, 'passed');
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('graph API validates argument types, preserves NUL and recovers on the same instance', async () => {
  const runtime = await Matec();
  assert.equal(typeof runtime.graph, 'function');
  for (const args of [[null], [42], ['<p />', {}]]) assert.throws(() => runtime.graph(...args), TypeError);
  for (let index = 0; index < 20; index++) {
    const invalid = runtime.graph('<p>\0</p>');
    assert.equal(invalid.ok, false);
    assert.equal(invalid.graph, null);
    assert.equal(invalid.diagnostics[0].code, 'MATE_SOURCE_NUL');
    assert.equal(runtime.graph('<p />').ok, true);
  }
  const metadata = runtime.graph('<p />', 'bad\0file');
  assert.equal(metadata.graph, null);
  assert.equal(metadata.diagnostics[0].code, 'MATE_INPUT_FILE');
  assert.equal(runtime.graph('<p />', '').source.file, '');
  assert.equal(runtime.graph('<p />', null).source.file, null);
  assert.equal(runtime.check('<p />').ok, true);
  assert.equal(runtime.manifest('<p />', 'after-graph').schemaVersion, 1);
  assert.ok(runtime.analyze('{#snippet broken()}').diagnostics.length);
  assert.ok(runtime.compile('<p />', 'after-graph').includes('after-graph'));
});

test('guidance catalogs and complete Markdown agree across native and JS/WASM without source input', async () => {
  const runtime = await Matec();
  const cli = fileURLToPath(new URL('../dist/bin/matec.js', import.meta.url));
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-guidance-api-'));
  const facadeRoot = path.join(directory, 'mate');
  const facade = path.join(facadeRoot, 'bin/mate.js');
  try {
    cpSync(new URL('../../mate/bin', import.meta.url), path.join(facadeRoot, 'bin'), { recursive: true });
    cpSync(new URL('../../mate/package.json', import.meta.url), path.join(facadeRoot, 'package.json'));
    const nativeName = process.platform === 'win32' ? 'matec.exe' : 'matec';
    const vendor = path.join('vendor', detectTarget(), nativeName);
    mkdirSync(path.dirname(path.join(facadeRoot, vendor)), { recursive: true });
    cpSync(fileURLToPath(new URL(`../dist/artifacts/${vendor.replaceAll('\\', '/')}`, import.meta.url)), path.join(facadeRoot, vendor));
    const catalog = runtime.skills();
    assert.equal(catalog.schemaVersion, 1);
    assert.deepEqual(catalog.skills.map(skill => skill.id), ['language', 'diagnostics', 'graph']);
    for (const [flags, expected] of [[['--skills', '--json'], catalog],
      ...catalog.skills.map(skill => [['--skill', skill.id, '--json'], runtime.skill(skill.id)])]) {
      for (const entry of [cli, facade]) {
        const result = spawnSync(process.execPath, [entry, ...flags], { cwd: directory, encoding: 'utf8',
          env: { ...process.env, MATE_RELEASE_VERSION: '99.99.99' } });
        assert.equal(result.status, 0, result.stderr);
        assert.equal(result.stderr, '');
        assert.deepEqual(JSON.parse(result.stdout), expected);
      }
    }
    for (const id of ['', 'Language', 'unknown', '../language', 'language\0graph']) {
      assert.throws(() => runtime.skill(id), RangeError);
      assert.equal(runtime.skill('language').version, catalog.version);
    }
    for (const id of [null, 42, {}, undefined]) assert.throws(() => runtime.skill(id), TypeError);
    for (let index = 0; index < 20; index++) {
      const changed = runtime.skill('graph');
      changed.skill.content = '';
      assert.ok(runtime.skill('graph').skill.content.includes('renderTarget'));
      assert.deepEqual(runtime.skills(), catalog);
    }
    assert.equal(runtime.check('<p />').ok, true);
    assert.equal(runtime.graph('<p />').ok, true);
    assert.equal(runtime.manifest('<p />', 'after-skills').schemaVersion, 1);
    for (const entry of [cli, facade]) {
      assert.equal(verifyBundledSkills({ command: process.execPath, args: [entry], root: directory,
        version: catalog.version, development: catalog.development, runtime }).status, 'passed');
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('repair plans agree across native, isolated facade and Node/WASM without source writes', async () => {
  const runtime = await Matec();
  const directory = mkdtempSync(path.join(tmpdir(), 'mate-repair-parity-'));
  const input = path.join(directory, 'repair café.mate');
  const output = input.replace(/\.mate$/, '.js');
  const cli = fileURLToPath(new URL('../dist/bin/matec.js', import.meta.url));
  const facadeRoot = path.join(directory, 'mate');
  const facade = path.join(facadeRoot, 'bin/mate.js');
  const sources = [
    '<p />',
    'let { value } = props()\r\n<button data-label="👋" onclick={value++}>{value}</button>',
    '{#snippet row(value)}<p>{value}</p>{/snippet}<main>{@render row()}</main>',
    '<!-- mate:shadow=invalid -->\n<p />', '', '<p>\0</p>',
  ];
  try {
    cpSync(new URL('../../mate/bin', import.meta.url), path.join(facadeRoot, 'bin'), { recursive: true });
    cpSync(new URL('../../mate/package.json', import.meta.url), path.join(facadeRoot, 'package.json'));
    const nativeName = process.platform === 'win32' ? 'matec.exe' : 'matec';
    const vendor = path.join('vendor', detectTarget(), nativeName);
    mkdirSync(path.dirname(path.join(facadeRoot, vendor)), { recursive: true });
    cpSync(fileURLToPath(new URL(`../dist/artifacts/${vendor.replaceAll('\\', '/')}`, import.meta.url)), path.join(facadeRoot, vendor));
    writeFileSync(output, 'preserve output');
    for (const source of sources) {
      writeFileSync(input, source);
      const expected = runtime.repairPlan(source, input);
      assert.equal(expected.source.hash, `sha256:${createHash('sha256').update(source).digest('hex')}`);
      assert.deepEqual(expected.diagnostics, runtime.check(source, input).diagnostics);
      for (const entry of [cli, facade]) {
        const result = spawnSync(process.execPath, [entry, input, '--repair-plan', '--json'], { encoding: 'utf8' });
        assert.equal(result.status, expected.ok ? 0 : 1, result.stderr);
        assert.equal(result.stderr, '');
        assert.deepEqual(JSON.parse(result.stdout), expected);
      }
      assert.equal(readFileSync(input, 'utf8'), source);
      assert.equal(readFileSync(output, 'utf8'), 'preserve output');
    }
    assert.ok(runtime.skill('diagnostics').skill.content.includes('--repair-plan'));
    for (const entry of [cli, facade]) {
      assert.equal(verifyRepairPlans({ command: process.execPath, args: [entry], root: directory, runtime }).status, 'passed');
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('repair API preserves metadata, validates types and recovers after unsupported/operational inputs', async () => {
  const runtime = await Matec();
  for (const args of [[null], [42], ['<p />', {}]]) assert.throws(() => runtime.repairPlan(...args), TypeError);
  for (let index = 0; index < 20; index++) {
    assert.equal(runtime.repairPlan('<p>\0</p>').status, 'unsupported');
    assert.equal(runtime.repairPlan('<p />', 'bad\0file').status, 'unavailable');
    assert.equal(runtime.repairPlan('<p />').status, 'notNeeded');
  }
  assert.equal(runtime.repairPlan('<p />', '').source.file, '');
  assert.equal(runtime.repairPlan('<p />', null).source.file, null);
  assert.equal(runtime.check('<p />').ok, true);
  assert.equal(runtime.graph('<p />').ok, true);
  assert.equal(runtime.manifest('<p />', 'after-plan').schemaVersion, 1);
  assert.ok(runtime.compile('<p />', 'after-plan').includes('after-plan'));
});
