import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export function verifyBundledSkills({ command, args = [], root, env = process.env, version, development = false, runtime }) {
  const directory = mkdtempSync(path.join(root, 'offline guidance-'));
  const ids = ['language', 'diagnostics', 'graph'];
  const invoke = flags => spawnSync(command, [...args, ...flags], { cwd: directory, encoding: 'utf8', timeout: 30000,
    env: { ...env, MATE_RELEASE_VERSION: '99.99.99', HTTPS_PROXY: 'http://127.0.0.1:1' } });
  const output = flags => {
    const result = invoke(flags);
    assert.equal(result.status, 0, result.error?.message ?? result.stderr);
    assert.equal(result.stderr, '');
    return result.stdout;
  };
  const metadata = report => {
    assert.equal(report.schemaVersion, 1);
    assert.equal(report.version, version);
    assert.equal(report.development, development);
  };
  try {
    writeFileSync(path.join(directory, 'mate.config.mjs'), "throw new Error('guidance must not load config')");
    writeFileSync(path.join(directory, 'source.mate'), 'deliberately invalid source');
    writeFileSync(path.join(directory, 'kept.txt'), 'keep output');
    const catalog = JSON.parse(output(['--skills', '--json']));
    metadata(catalog);
    assert.deepEqual(catalog.skills.map(skill => skill.id), ids);
    assert.deepEqual(JSON.parse(output(['--skills', '--json'])), catalog);
    assert.ok(output(['--skills']).startsWith(`Mate ${version}${development ? ' (development build)' : ''}\n`));
    if (runtime) assert.deepEqual(runtime.skills(), catalog);
    const guides = [];
    for (const [index, id] of ids.entries()) {
      const guide = JSON.parse(output(['--skill', id, '--json']));
      metadata(guide);
      const { title, description, content, sources } = guide.skill;
      assert.deepEqual({ id: guide.skill.id, title, description }, catalog.skills[index]);
      assert.ok(typeof content === 'string' && content.length > 100);
      assert.ok(sources.length > 0 && sources.every(source => source.path.startsWith('vault/docs/') && source.start && source.end));
      assert.ok(!content.includes('\r'));
      const markdown = output(['--skill', id]);
      assert.ok(markdown.startsWith(`# ${title}\n\nMate ${version}${development ? ' (development build)' : ''}\n\n`));
      assert.ok(markdown.endsWith(content));
      if (runtime) assert.deepEqual(runtime.skill(id), guide);
      guides.push(guide);
    }
    assert.ok(guides[0].skill.content.includes('props()'));
    assert.ok(guides[1].skill.content.includes('MATE_PROP_READONLY'));
    assert.ok(guides[1].skill.content.includes('MATE_PROJECT_EMPTY'));
    assert.ok(guides[2].skill.content.includes('renderTarget'));
    for (const flags of [['--skill', 'unknown', '--json'], ['--skill', 'Language'], ['--skill', '../language'],
      ['--skill', ''], ['--skills', '--skill', 'graph'], ['--skills', '--check'], ['--skills', '--graph'],
      ['--skills', '--manifest'], ['--skills', '--output', 'kept.txt'], ['--skills', '--exclude', 'src'],
      ['--skills', 'source.mate']]) {
      const result = invoke(flags);
      assert.equal(result.status, 2, flags.join(' '));
      assert.equal(result.stdout, '');
      assert.notEqual(result.stderr, '');
    }
    if (runtime) {
      assert.throws(() => runtime.skill('language\0graph'), RangeError);
      assert.throws(() => runtime.skill(null), TypeError);
      const changed = runtime.skill('language');
      changed.skill.content = '';
      assert.deepEqual(runtime.skill('language'), guides[0]);
    }
    assert.deepEqual(JSON.parse(output(['--skills', '--json'])), catalog);
    assert.equal(readFileSync(path.join(directory, 'source.mate'), 'utf8'), 'deliberately invalid source');
    assert.equal(readFileSync(path.join(directory, 'kept.txt'), 'utf8'), 'keep output');
    assert.deepEqual(readdirSync(directory).sort(), ['kept.txt', 'mate.config.mjs', 'source.mate']);
    return { status: 'passed', version, development, ids, guideBytes: guides.map(guide => Buffer.byteLength(guide.skill.content)),
      apiParity: runtime ? 'passed' : 'not requested', offline: true, noWrites: true, exits: [0, 2] };
  } finally {
    rmSync(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
