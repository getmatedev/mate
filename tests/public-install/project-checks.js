import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

// Shared black-box probe: exercised by workspace API tests and opt-in public matrices.
export function verifyProjectChecks({ command, args = [], root, env = process.env, checkSource }) {
  const project = mkdtempSync(path.join(root, 'project check-'));
  const sources = [
    ['src/a-invalid.mate', 'let { value } = props()\r\n<button data-label="👋" onclick={value++}>{value}</button>'],
    ['src/café.mate', '<p>Hello</p>'],
    ['src/z-valid.mate', "import Card from './unresolved.mate'\nconst never = (() => { throw new Error('must not execute') })()\n<Card />"],
  ];
  const invoke = (extra = [], json = true) => spawnSync(command,
    [...args, project, '--check', ...(json ? ['--json'] : []), '--exclude', 'fixtures', ...extra],
    { cwd: root, env, encoding: 'utf8', timeout: 30000 });
  const reportFor = (result, status) => {
    assert.equal(result.status, status, result.error?.message ?? result.stderr);
    assert.equal(result.stderr, '');
    const report = JSON.parse(result.stdout);
    assert.equal(report.schemaVersion, 1);
    assert.equal(report.kind, 'project');
    assert.deepEqual(report.source, { directory: project });
    return report;
  };
  try {
    for (const [file, source] of [...sources, ['fixtures/bad.mate', 'invalid'], ['node_modules/ignored/bad.mate', 'invalid'], ['src/dist/bad.mate', 'invalid']]) {
      mkdirSync(path.dirname(path.join(project, file)), { recursive: true });
      writeFileSync(path.join(project, file), source);
    }
    writeFileSync(path.join(project, 'src/a-invalid.js'), 'keep output');
    writeFileSync(path.join(project, 'mate.config.mjs'), "throw new Error('must not load config')");
    const invalid = reportFor(invoke(), 1);
    assert.equal(invalid.ok, false);
    assert.deepEqual(invalid.diagnostics, []);
    assert.deepEqual(invalid.files.map(file => file.source.file), sources.map(([file]) => file));
    assert.equal(invalid.files[0].diagnostics[0].code, 'MATE_PROP_READONLY');
    const range = { start: { line: 1, character: 33 }, end: { line: 1, character: 38 } };
    assert.deepEqual(invalid.files[0].diagnostics[0].range, range);
    assert.ok(invalid.files.slice(1).every(file => file.ok));
    if (checkSource) assert.deepEqual(invalid.files, sources.map(([file, source]) => checkSource(source, file)));
    const human = invoke([], false);
    assert.equal(human.status, 1);
    assert.equal(human.stdout, '');
    assert.match(human.stderr, /a-invalid\.mate:2:34: error \[MATE_PROP_READONLY\]/);
    assert.match(human.stderr, /checked 3 files/);

    writeFileSync(path.join(project, 'a-bytes.mate'), Buffer.from([0xff]));
    const unreadable = reportFor(invoke(), 2);
    assert.equal(unreadable.ok, false);
    assert.equal(unreadable.files.length, 4);
    assert.equal(unreadable.files[0].diagnostics[0].code, 'MATE_IO_READ');
    assert.equal(unreadable.files[0].diagnostics[0].range, null);
    assert.equal(unreadable.files.at(-1).ok, true);

    const recovered = reportFor(invoke(['--exclude', 'a-bytes.mate', '--exclude', './src//a-invalid.mate']), 0);
    assert.equal(recovered.ok, true);
    assert.deepEqual(recovered.files.map(file => file.source.file), ['src/café.mate', 'src/z-valid.mate']);
    const empty = reportFor(invoke(['--exclude', 'src', '--exclude', 'a-bytes.mate']), 2);
    assert.equal(empty.ok, false);
    assert.deepEqual(empty.files, []);
    assert.equal(empty.diagnostics[0].code, 'MATE_PROJECT_EMPTY');
    assert.equal(empty.diagnostics[0].range, null);
    const excluded = reportFor(invoke(['--exclude', '../outside']), 2);
    assert.deepEqual(excluded.files, []);
    assert.equal(excluded.diagnostics[0].code, 'MATE_PROJECT_EXCLUDE');
    for (const [file, source] of sources) assert.equal(readFileSync(path.join(project, file), 'utf8'), source);
    assert.equal(readFileSync(path.join(project, 'src/a-invalid.js'), 'utf8'), 'keep output');
    assert.equal(existsSync(path.join(project, 'src/z-valid.js')), false);
    return { status: 'passed', selectedFiles: sources.map(([file]) => file), utf16Range: range,
      exits: [0, 1, 2], exclusionsAndEmpty: 'passed', noWrites: true };
  } finally {
    rmSync(project, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
