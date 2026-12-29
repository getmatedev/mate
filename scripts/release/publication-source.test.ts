import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { publicationEnvironment } from './publisher-environment';
import { getPublicationChannel } from './release-policy';

const mainSha = 'a'.repeat(40);
const betaSha = 'b'.repeat(40);

test('publication rejects a workflow_run identity instead of rewriting its signed source', () => {
  const original = {
    GITHUB_REF: 'refs/heads/main', GITHUB_REF_NAME: 'main', GITHUB_SHA: mainSha,
    GITHUB_WORKFLOW_REF: 'getmatedev/mate/.github/workflows/release.yml@refs/heads/main',
    GITHUB_WORKFLOW_SHA: mainSha, GITHUB_EVENT_NAME: 'workflow_run',
  };
  assert.throws(() => publicationEnvironment(original, 'beta', betaSha, betaSha), /native beta/);
  assert.equal(original.GITHUB_SHA, mainSha);
  assert.equal(original.GITHUB_REF, 'refs/heads/main');
});

test('native main/beta publication preserves every GitHub identity field', () => {
  for (const branch of ['main', 'beta']) {
    const original = {
      GITHUB_REF: `refs/heads/${branch}`, GITHUB_REF_NAME: branch, GITHUB_SHA: betaSha,
      GITHUB_WORKFLOW_REF: `getmatedev/mate/.github/workflows/release.yml@refs/heads/${branch}`,
      GITHUB_WORKFLOW_SHA: betaSha, GITHUB_EVENT_NAME: 'workflow_dispatch',
    };
    const result = publicationEnvironment(original, branch, betaSha, betaSha);
    for (const key of Object.keys(original)) assert.equal(result[key], original[key]);
    for (const change of [{ GITHUB_SHA: mainSha }, { GITHUB_WORKFLOW_SHA: mainSha }, { GITHUB_REF_NAME: 'other' }, { GITHUB_EVENT_NAME: 'workflow_run' }]) {
      assert.throws(() => publicationEnvironment({ ...original, ...change }, branch, betaSha, betaSha), /native/);
    }
  }
});

test('publication source rejects a mismatched checkout, invalid commit, and unsupported branch', () => {
  assert.throws(() => publicationEnvironment({}, 'beta', betaSha, mainSha), /checked-out/);
  for (const source of ['', 'invalid', `${betaSha}\ninjected=value`]) {
    assert.throws(() => publicationEnvironment({}, 'beta', source, source), /checked-out/);
  }
  assert.throws(() => publicationEnvironment({}, 'feature/example', mainSha, mainSha), /main or beta/);
  const manual = { GITHUB_WORKFLOW_REF: 'getmatedev/mate/.github/workflows/release.yml@refs/heads/beta', GITHUB_WORKFLOW_SHA: betaSha, GITHUB_SHA: betaSha, GITHUB_REF: 'refs/heads/beta', GITHUB_REF_NAME: 'beta', GITHUB_EVENT_NAME: 'workflow_dispatch' };
  assert.equal(publicationEnvironment(manual, 'beta', betaSha, betaSha).GITHUB_WORKFLOW_REF, manual.GITHUB_WORKFLOW_REF);
});

test('the publication boundary binds normal and prerelease versions to their branches', () => {
  assert.equal(getPublicationChannel('0.9.0-beta.4', 'beta'), 'beta');
  assert.equal(getPublicationChannel('0.9.0', 'main'), 'latest');
  assert.throws(() => getPublicationChannel('0.9.0', 'beta'), /requires/);
  assert.throws(() => getPublicationChannel('0.9.0-beta.4', 'main'), /requires/);
  assert.throws(() => getPublicationChannel('v0.9.0-beta.4', 'beta'), /Unsupported/);
});

test('the real publisher rejects forbidden releases before touching package files or npm', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'mate-publication-guard-'));
  try {
    for (const [branch, version] of [['main', '0.9.0-beta.4'], ['beta', '0.9.0']]) {
      const result = spawnSync(process.execPath, [path.join(import.meta.dir, 'publish-packages.ts'), version], {
        cwd: root, env: { ...process.env, RELEASE_BRANCH: branch }, encoding: 'utf8', timeout: 10000,
      });
      assert.equal(result.status, 1);
      assert.match(result.stderr, /requires/);
      assert.doesNotMatch(result.stderr, /ENOENT|Cannot inspect|Publishing .* failed/);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('prepare and publisher commands reject candidate drift before package I/O', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'mate-version-guard-'));
  try {
    for (const script of ['sync-workspace-versions.ts', 'publish-packages.ts']) {
      const result = spawnSync(process.execPath, [path.join(import.meta.dir, script), '0.9.0'], {
        cwd: root, env: { ...process.env, RELEASE_BRANCH: 'main', EXPECTED_RELEASE_VERSION: '0.9.1' }, encoding: 'utf8', timeout: 10000,
      });
      assert.equal(result.status, 1);
      assert.match(result.stderr, /differs from expected/);
      assert.doesNotMatch(result.stderr, /ENOENT|Cannot inspect|Publishing .* failed/);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('publication rechecks a real remote branch after builds before running the publisher', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'mate-stale-publication-'));
  const cwd = path.join(root, 'work');
  mkdirSync(cwd);
  const env = {
    PATH: process.env.PATH, HOME: root, GIT_CONFIG_GLOBAL: path.join(root, 'gitconfig'), GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'CI fixture', GIT_AUTHOR_EMAIL: 'ci@example.invalid', GIT_COMMITTER_NAME: 'CI fixture', GIT_COMMITTER_EMAIL: 'ci@example.invalid',
  };
  writeFileSync(env.GIT_CONFIG_GLOBAL, '');
  const git = (...args: string[]) => {
    const result = spawnSync('git', args, { cwd, env, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  try {
    git('init', '--bare', '--initial-branch=main', path.join(root, 'remote.git'));
    git('init', '--initial-branch=main');
    git('remote', 'add', 'origin', path.join(root, 'remote.git'));
    writeFileSync(path.join(cwd, 'README.md'), 'Initial\n');
    git('add', '.');
    git('commit', '-m', 'chore: baseline');
    const tested = git('rev-parse', 'HEAD');
    writeFileSync(path.join(cwd, 'README.md'), 'New head\n');
    git('add', '.');
    git('commit', '-m', 'chore: advance branch');
    git('push', 'origin', 'main');
    git('checkout', '--detach', tested);
    const result = spawnSync(process.execPath, [path.join(import.meta.dir, 'run-semantic-release.ts'), 'publish'], {
      cwd, encoding: 'utf8', timeout: 10000,
      env: { ...env, RELEASE_BRANCH: 'main', RELEASE_SOURCE_SHA: tested, EXPECTED_RELEASE_VERSION: '0.9.0',
        GITHUB_EVENT_NAME: 'workflow_dispatch', GITHUB_REF: 'refs/heads/main', GITHUB_REF_NAME: 'main', GITHUB_SHA: tested,
        GITHUB_WORKFLOW_REF: 'getmatedev/mate/.github/workflows/release.yml@refs/heads/main', GITHUB_WORKFLOW_SHA: tested },
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /no longer the current tested branch head/);
    assert.doesNotMatch(result.stderr, /Script not found|npm publish/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
