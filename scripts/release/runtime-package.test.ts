import assert from 'node:assert/strict';
import { test } from 'node:test';
import { accessSync, constants, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { prepareCompilerRuntimePackage, validatePackedFiles } from './runtime-package';

const repositoryRoot = path.resolve(import.meta.dir, '../..');

test('fresh compiler packages contain an importable API, executable launcher, and each native target', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'mate-runtime-package-'));
  const packageRoot = path.join(root, 'compiler');
  const artifacts = path.join(root, 'artifacts');
  const targets = ['darwin-arm64', 'linux-x64-gnu', 'win32-x64-msvc'];
  const metadata = {
    ...JSON.parse(readFileSync(path.join(repositoryRoot, 'packages/compiler/package.json'), 'utf8')),
    version: '0.8.1',
  };
  function run(command: string, args: string[], cwd = packageRoot) {
    const result = spawnSync(command, args, { cwd, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  }
  try {
    mkdirSync(path.join(packageRoot, 'dev/runtime'), { recursive: true });
    mkdirSync(artifacts);
    cpSync(path.join(repositoryRoot, 'packages/compiler/dev/runtime/index.js'), path.join(packageRoot, 'dev/runtime/index.js'));
    writeFileSync(path.join(packageRoot, 'package.json'), JSON.stringify(metadata));
    writeFileSync(path.join(artifacts, 'mate.wasm'), 'wasm fixture');
    writeFileSync(path.join(artifacts, 'mate.js'), `export default async ({ locateFile }) => {
      if (!locateFile('matec.wasm').endsWith('/matec.wasm')) throw new Error('Wrong WASM path');
      let pointer = 0;
      const strings = new Map();
      return {
        lengthBytesUTF8: (value) => value.length,
        _malloc: () => ++pointer,
        stringToUTF8: (value, address) => strings.set(address, value),
        _parse_component: (source, name) => { strings.set(++pointer, strings.get(name) + ':' + strings.get(source)); return pointer; },
        _analyze_component: (source) => { strings.set(++pointer, JSON.stringify({ schemaVersion: 1, source: strings.get(source) })); return pointer; },
        _manifest_component: (source, name, file) => {
          if (strings.size !== (file ? 3 : 2)) throw new Error('Manifest leaked an allocation');
          const result = strings.get(source) === 'invalid'
            ? '\\u001eMATE_ERROR:Mate 1:1: invalid source'
            : JSON.stringify({ schemaVersion: 1, source: { name: strings.get(name), file: file ? strings.get(file) : null } });
          strings.set(++pointer, result);
          return pointer;
        },
        _check_component: (address) => {
          if (strings.size !== 1) throw new Error('Check leaked an allocation');
          const request = JSON.parse(strings.get(address));
          const result = request.source === 'broken-json' ? 'not json' : JSON.stringify({ source: request.source, file: request.file });
          strings.set(++pointer, result);
          return pointer;
        },
        _graph_component: (address) => {
          if (strings.size !== 1) throw new Error('Graph leaked an allocation');
          const request = JSON.parse(strings.get(address));
          if (request.source === 'native-throw') throw new Error('Graph native failure');
          const result = request.source === 'broken-json' ? 'not json' : JSON.stringify({ source: request.source, file: request.file });
          strings.set(++pointer, result);
          return pointer;
        },
        _repair_plan_component: (address) => {
          if (strings.size !== 1) throw new Error('Repair plan leaked an allocation');
          const request = JSON.parse(strings.get(address));
          if (request.source === 'native-throw') throw new Error('Repair native failure');
          strings.set(++pointer, request.source === 'broken-json' ? 'not json' : JSON.stringify(request));
          return pointer;
        },
        _skills_catalog: () => {
          if (strings.size !== 0) throw new Error('Skills leaked an allocation');
          strings.set(++pointer, JSON.stringify({ schemaVersion: 1, version: '5.6.7', development: false, skills: [{ id: 'language' }] }));
          return pointer;
        },
        _skill_guide: (address) => {
          if (strings.size !== 1) throw new Error('Skill leaked an allocation');
          const id = JSON.parse(strings.get(address));
          if (id === 'native-throw') throw new Error('Skill native failure');
          strings.set(++pointer, id === 'broken-json' ? 'not json' : JSON.stringify(id === 'language'
            ? { schemaVersion: 1, version: '5.6.7', development: false, skill: { id, content: 'Guide text' } } : null));
          return pointer;
        },
        UTF8ToString: (address) => strings.get(address),
        _free: (address) => strings.delete(address),
        _free_string: (address) => strings.delete(address)
      };
    };`);
    for (const target of targets) {
      const directory = path.join(artifacts, target);
      mkdirSync(directory);
      const executable = target.startsWith('win32') ? 'matec.exe' : 'matec';
      // Uploaded artifacts can arrive without executable permissions.
      writeFileSync(path.join(directory, executable), '#!/usr/bin/env node\nconsole.log("native:" + process.argv.slice(2).join(" "));\n', { mode: 0o644 });
    }
    prepareCompilerRuntimePackage(packageRoot, path.join(artifacts, 'mate.js'), path.join(artifacts, 'mate.wasm'), artifacts);

    writeFileSync(path.join(packageRoot, 'verify.mjs'), `import { Matec, version } from '@getmate/compiler';
      console.log(version + ':' + (await Matec()).compile('source', 'component'));`);
    assert.equal(run('node', ['verify.mjs']), '0.8.1:component:source');
    writeFileSync(path.join(packageRoot, 'verify-analysis.mjs'), `import { Matec } from '@getmate/compiler';
      console.log(JSON.stringify((await Matec()).analyze('source')));`);
    assert.deepEqual(JSON.parse(run('node', ['verify-analysis.mjs'])), { schemaVersion: 1, source: 'source' });
    writeFileSync(path.join(packageRoot, 'verify-manifest.mjs'), `import assert from 'node:assert/strict';
      import { Matec } from '@getmate/compiler';
      const runtime = await Matec();
      assert.equal(runtime.manifest('source', 'component').source.file, null);
      assert.equal(runtime.manifest('source', 'component', '').source.file, '');
      assert.throws(() => runtime.manifest('invalid', 'component', 'bad.mate'), SyntaxError);
      console.log(JSON.stringify(runtime.manifest('source', 'component', 'src/card.mate')));`);
    assert.deepEqual(JSON.parse(run('node', ['verify-manifest.mjs'])), {
      schemaVersion: 1, source: { name: 'component', file: 'src/card.mate' },
    });
    writeFileSync(path.join(packageRoot, 'verify-check.mjs'), `import assert from 'node:assert/strict';
      import { Matec } from '@getmate/compiler';
      const runtime = await Matec();
      assert.deepEqual(runtime.check('a\\0b'), { source: 'a\\0b', file: null });
      assert.throws(() => runtime.check('broken-json'), SyntaxError);
      assert.throws(() => runtime.check(null), TypeError);
      console.log(JSON.stringify(runtime.check('source', 'src/card.mate')));`);
    assert.deepEqual(JSON.parse(run('node', ['verify-check.mjs'])), { source: 'source', file: 'src/card.mate' });
    writeFileSync(path.join(packageRoot, 'verify-graph.mjs'), `import assert from 'node:assert/strict';
      import { Matec } from '@getmate/compiler';
      const runtime = await Matec();
      assert.deepEqual(runtime.graph('a\\0b'), { source: 'a\\0b', file: null });
      assert.throws(() => runtime.graph('broken-json'), SyntaxError);
      assert.throws(() => runtime.graph('native-throw'), /Graph native failure/);
      assert.throws(() => runtime.graph(null), TypeError);
      assert.throws(() => runtime.graph('source', {}), TypeError);
      console.log(JSON.stringify(runtime.graph('source', 'src/card.mate')));`);
    assert.deepEqual(JSON.parse(run('node', ['verify-graph.mjs'])), { source: 'source', file: 'src/card.mate' });
    writeFileSync(path.join(packageRoot, 'verify-skills.mjs'), `import assert from 'node:assert/strict';
      import { Matec } from '@getmate/compiler';
      const runtime = await Matec();
      assert.equal(runtime.skills().version, '5.6.7');
      assert.equal(runtime.skill('language').skill.content, 'Guide text');
      assert.throws(() => runtime.skill('broken-json'), SyntaxError);
      assert.throws(() => runtime.skill('native-throw'), /Skill native failure/);
      assert.throws(() => runtime.skill('language\\0graph'), RangeError);
      assert.throws(() => runtime.skill(null), TypeError);
      assert.equal(runtime.skills().version, '5.6.7');
      console.log(runtime.skill('language').version);`);
    assert.equal(run('node', ['verify-skills.mjs']), '5.6.7');
    writeFileSync(path.join(packageRoot, 'verify-repair.mjs'), `import assert from 'node:assert/strict';
      import { Matec } from '@getmate/compiler';
      const runtime = await Matec();
      assert.deepEqual(runtime.repairPlan('a\\0b'), { source: 'a\\0b', file: null });
      assert.throws(() => runtime.repairPlan('broken-json'), SyntaxError);
      assert.throws(() => runtime.repairPlan('native-throw'), /Repair native failure/);
      assert.throws(() => runtime.repairPlan(null), TypeError);
      assert.throws(() => runtime.repairPlan('source', {}), TypeError);
      console.log(JSON.stringify(runtime.repairPlan('source', 'src/card.mate')));`);
    assert.deepEqual(JSON.parse(run('node', ['verify-repair.mjs'])), { source: 'source', file: 'src/card.mate' });
    for (const target of targets) {
      const executable = target.startsWith('win32') ? 'matec.exe' : 'matec';
      accessSync(path.join(packageRoot, 'dist/artifacts/vendor', target, executable), constants.X_OK);
    }
    if (process.platform !== 'win32') {
      assert.equal(run('node', ['dist/bin/matec.js', '--help']), 'native:--help');
    }
    const [packed] = JSON.parse(run('npm', ['pack', '--json', '--dry-run', '--ignore-scripts']));
    validatePackedFiles(metadata, packed.files.map((file) => file.path));
    assert.ok(packed.files.some((file) => file.path === 'dist/artifacts/wasm/matec.wasm'));
    assert.ok(packed.files.some((file) => file.path === 'dist/bin/matec.js'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('publication rejects missing API, bin, type, and wildcard export files', () => {
  const metadata = {
    name: 'fixture', main: './index.js', types: './index.d.ts',
    bin: { fixture: 'bin/fixture.js' },
    exports: { '.': { import: './index.js' }, './queries/*': './queries/*' },
  };
  const files = ['index.js', 'index.d.ts', 'bin/fixture.js', 'queries/highlights.scm'];
  assert.doesNotThrow(() => validatePackedFiles(metadata, files));
  for (const missing of files) {
    assert.throws(() => validatePackedFiles(metadata, files.filter((file) => file !== missing)), /Missing packed entrypoint/);
  }
});

test('compiler assembly rejects incomplete native artifacts before writing package output', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'mate-runtime-missing-'));
  try {
    assert.throws(() => prepareCompilerRuntimePackage(root, 'missing.js', 'missing.wasm', root), /Missing runtime artifact/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('runtime packages require all declared native targets in their tarballs', () => {
  const packages = [
    ['@getmate/mate', 'vendor', 'matec'],
    ['@getmate/compiler', 'dist/artifacts/vendor', 'matec'],
    ['@getmate/tree-sitter-mate', 'dist/artifacts/vendor', 'tree-sitter-mate'],
  ];
  for (const [name, directory, binary] of packages) {
    const files = [
      `${directory}/darwin-arm64/${binary}`,
      `${directory}/linux-x64-gnu/${binary}`,
      `${directory}/win32-x64-msvc/${binary}.exe`,
    ];
    assert.doesNotThrow(() => validatePackedFiles({ name }, files));
    assert.throws(() => validatePackedFiles({ name }, files.filter((file) => !file.includes('linux-x64-gnu'))), /linux-x64-gnu/);
  }
});
