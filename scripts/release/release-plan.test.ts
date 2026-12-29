import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { planRelease, releasePlan, writeReleasePlan } from './plan-release.mjs';

test('release planning uses configured dry-run analysis and leaves the environment intact', async () => {
  const env = { GITHUB_SHA: 'a'.repeat(40), GITHUB_REF: 'refs/heads/beta', RELEASE_BRANCH: 'beta' };
  const config = { cwd: '/fixture', env };
  const plan = await planRelease(async (options: unknown, context: unknown) => {
    assert.deepEqual(options, { dryRun: true });
    assert.equal(context, config);
    return { nextRelease: { version: '0.9.0-beta.6' } };
  }, config);
  assert.deepEqual(plan, { shouldRelease: true, version: '0.9.0-beta.6' });
  assert.equal(env.GITHUB_SHA, 'a'.repeat(40));
  assert.equal(env.GITHUB_REF, 'refs/heads/beta');
  assert.deepEqual(await planRelease(async () => false, config), { shouldRelease: false, version: '' });
  await assert.rejects(() => planRelease(async () => { throw new Error('analysis failed'); }, config), /analysis failed/);
});

test('invalid or non-beta plans fail instead of silently skipping or injecting outputs', () => {
  for (const value of [null, undefined, {}, { releases: [] }, { nextRelease: {} }, { nextRelease: { version: '0.9.0' } }, { nextRelease: { version: '0.9.0-beta.6\ninjected=true' } }]) {
    assert.throws(() => releasePlan(value, 'beta'));
  }
  let output = '';
  writeReleasePlan({ shouldRelease: false, version: '' }, (value: string) => { output += value; });
  assert.equal(output, 'should_release=false\nnext_version=\n');
  assert.throws(() => writeReleasePlan({ shouldRelease: false, version: '\ninjected=true' }, () => assert.fail('must not write')));
});

test('a planned candidate must refer to the validated source when supplied', async () => {
  const source = 'a'.repeat(40);
  const context = { env: { RELEASE_SOURCE_SHA: source, RELEASE_BRANCH: 'beta' } };
  assert.deepEqual(await planRelease(async () => ({ nextRelease: { version: '0.9.0-beta.6', gitHead: source } }), context), { shouldRelease: true, version: '0.9.0-beta.6' });
  for (const gitHead of [undefined, 'b'.repeat(40)]) {
    await assert.rejects(() => planRelease(async () => ({ nextRelease: { version: '0.9.0-beta.6', gitHead } }), context), /validated checkout/);
  }
});

test('main plans accept normal versions and enforce an explicitly expected candidate', async () => {
  const source = 'a'.repeat(40);
  const context = { env: { RELEASE_SOURCE_SHA: source, RELEASE_BRANCH: 'main', EXPECTED_RELEASE_VERSION: '0.9.0' } };
  const result = (version: string) => async () => ({ nextRelease: { version, gitHead: source } });
  assert.deepEqual(await planRelease(result('0.9.0'), context), { shouldRelease: true, version: '0.9.0' });
  await assert.rejects(() => planRelease(result('1.0.0'), context), /expected/);
  await assert.rejects(() => planRelease(result('0.9.0-beta.6'), context), /requires/);
  assert.throws(() => releasePlan(false, 'feature/example'), /main or beta/);
  let output = '';
  writeReleasePlan({ shouldRelease: true, version: '0.9.0' }, (value: string) => { output += value; });
  assert.equal(output, 'should_release=true\nnext_version=0.9.0\n');
});

test('native/WASM builds depend on candidate planning, not just branch acceptance', () => {
  const workflow: any = Bun.YAML.parse(readFileSync(path.resolve(import.meta.dir, '../../.github/workflows/release.yml'), 'utf8'));
  const preflight = workflow.jobs['release-preflight'];
  assert.equal(preflight.outputs.should_release, '${{ steps.plan.outputs.should_release }}');
  const plan = preflight.steps.find((step: any) => step.id === 'plan');
  assert.equal(plan.run, 'bun scripts/release/run-semantic-release.ts plan');
  assert.equal(plan.env.RELEASE_SOURCE_SHA, '${{ github.sha }}');
  assert.equal(preflight.steps[0].with['fetch-depth'], 0);
  assert.ok(preflight.steps.some((step: any) => step.run === 'bun install --frozen-lockfile --ignore-scripts'));
  assert.equal(plan.env.EXPECTED_RELEASE_VERSION, '${{ inputs.expected_version }}');
  const publication = workflow.jobs.release.steps.find((step: any) => step.name === 'Run semantic-release');
  assert.equal(publication.env.EXPECTED_RELEASE_VERSION, '${{ needs.release-preflight.outputs.next_version }}');
  for (const name of ['build-binaries', 'build-wasm-assets', 'release']) {
    assert.equal(workflow.jobs[name].if, "${{ needs.release-preflight.outputs.should_release == 'true' }}");
  }
});

test('the planning CLI rejects a non-native publication context before analysis', () => {
  const cwd = path.resolve(import.meta.dir, '../..');
  const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' });
  assert.equal(head.status, 0);
  const result = spawnSync(process.execPath, [path.join(import.meta.dir, 'run-semantic-release.ts'), 'plan'], {
    cwd, encoding: 'utf8', timeout: 10000,
    env: { ...process.env, RELEASE_BRANCH: 'beta', RELEASE_SOURCE_SHA: head.stdout.trim(), GITHUB_EVENT_NAME: 'workflow_run', GITHUB_REF: 'refs/heads/main' },
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /native beta/);
});

for (const scenario of [
    { branch: 'beta', message: 'docs: update guide', rules: undefined, expected: false },
    { branch: 'beta', message: 'fix: correct behavior', rules: undefined, expected: true },
    { branch: 'beta', message: 'docs: configured release', rules: [{ type: 'docs', release: 'patch' }], expected: true },
    { branch: 'main', message: 'docs: update guide', rules: undefined, expected: false },
    { branch: 'main', message: 'fix: stable behavior', rules: undefined, expected: true },
]) {
  test(`real ${scenario.branch} analysis respects ${scenario.message} without publication side effects`, () => {
    const require = createRequire(import.meta.url);
    const releaseRequire = createRequire(require.resolve('semantic-release'));
    const analyzer = releaseRequire.resolve('@semantic-release/commit-analyzer');
    const exec = require.resolve('@semantic-release/exec');
    const root = mkdtempSync(path.join(tmpdir(), 'mate-release-plan-'));
    const work = path.join(root, 'work');
    const remote = path.join(root, 'remote.git');
    mkdirSync(work);
    const gitconfig = path.join(root, 'gitconfig');
    writeFileSync(gitconfig, '');
    // Isolate fixture repositories from the user's identity/config and CI provider context.
    const env = {
      PATH: process.env.PATH, HOME: root, TMPDIR: root,
      GIT_CONFIG_GLOBAL: gitconfig, GIT_CONFIG_NOSYSTEM: '1',
      GIT_AUTHOR_NAME: 'CI fixture', GIT_AUTHOR_EMAIL: 'ci@example.invalid',
      GIT_COMMITTER_NAME: 'CI fixture', GIT_COMMITTER_EMAIL: 'ci@example.invalid',
      GITHUB_OUTPUT: path.join(root, 'outputs'),
      RELEASE_BRANCH: scenario.branch,
    };
    const git = (...args: string[]) => {
      const result = spawnSync('git', args, { cwd: work, env, encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
      return result.stdout.trim();
    };
    try {
      git('init', '--bare', '--initial-branch=main', remote);
      git('init', '--initial-branch=main');
      git('remote', 'add', 'origin', remote);
      writeFileSync(path.join(work, 'package.json'), JSON.stringify({ name: 'release-fixture', version: '1.0.0' }));
      writeFileSync(path.join(work, '.releaserc.json'), JSON.stringify({
        ci: false,
        repositoryUrl: pathToFileURL(remote).href,
        branches: ['main', { name: 'beta', prerelease: true, channel: 'beta' }],
        plugins: [[analyzer, { releaseRules: scenario.rules }], [exec, {
          prepareCmd: `node -e "require('fs').writeFileSync('prepared', 'unexpected')"`,
          publishCmd: `node -e "require('fs').writeFileSync('published', 'unexpected')"`,
        }]],
      }));
      git('add', '.');
      git('commit', '-m', 'chore: baseline');
      git('tag', 'v1.0.0');
      git('push', 'origin', 'main', '--tags');
      if (scenario.branch === 'beta') git('checkout', '-b', 'beta');
      writeFileSync(path.join(work, 'README.md'), 'Fixture\n');
      git('add', '.');
      git('commit', '-m', scenario.message);
      git('push', 'origin', scenario.branch);
      const beforeHead = git('rev-parse', 'HEAD');
      const beforeTags = git('tag', '--list');
      const beforeRemote = git('ls-remote', 'origin');
      const result = spawnSync('node', [path.join(import.meta.dir, 'plan-release.mjs')], { cwd: work, env, encoding: 'utf8', timeout: 30000 });
      assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
      const output = readFileSync(env.GITHUB_OUTPUT, 'utf8');
      assert.match(output, new RegExp(`^should_release=${scenario.expected}\\n`));
      if (scenario.expected) assert.match(output, scenario.branch === 'beta' ? /next_version=\d+\.\d+\.\d+-beta\.\d+\n$/ : /next_version=\d+\.\d+\.\d+\n$/);
      else assert.match(output, /next_version=\n$/);
      assert.equal(existsSync(path.join(work, 'prepared')), false);
      assert.equal(existsSync(path.join(work, 'published')), false);
      assert.equal(git('rev-parse', 'HEAD'), beforeHead);
      assert.equal(git('tag', '--list'), beforeTags);
      assert.equal(git('ls-remote', 'origin'), beforeRemote);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
}
