import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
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

test('native beta publication preserves every GitHub identity field', () => {
  const original = {
    GITHUB_REF: 'refs/heads/beta', GITHUB_REF_NAME: 'beta', GITHUB_SHA: betaSha,
    GITHUB_WORKFLOW_REF: 'getmatedev/mate/.github/workflows/release.yml@refs/heads/beta',
    GITHUB_WORKFLOW_SHA: betaSha, GITHUB_EVENT_NAME: 'workflow_dispatch',
  };
  const result = publicationEnvironment(original, 'beta', betaSha, betaSha);
  for (const key of Object.keys(original)) assert.equal(result[key], original[key]);
  assert.throws(() => publicationEnvironment({ ...original, GITHUB_SHA: mainSha }, 'beta', betaSha, betaSha), /native beta/);
  assert.throws(() => publicationEnvironment({ ...original, GITHUB_EVENT_NAME: 'workflow_run' }, 'beta', betaSha, betaSha), /native beta/);
});

test('publication source rejects a mismatched checkout, invalid commit, and non-beta branch', () => {
  assert.throws(() => publicationEnvironment({}, 'beta', betaSha, mainSha), /checked-out/);
  for (const source of ['', 'invalid', `${betaSha}\ninjected=value`]) {
    assert.throws(() => publicationEnvironment({}, 'beta', source, source), /checked-out/);
  }
  assert.throws(() => publicationEnvironment({}, 'main', mainSha, mainSha), /only.*beta/);
  const manual = { GITHUB_WORKFLOW_REF: 'getmatedev/mate/.github/workflows/release.yml@refs/heads/beta', GITHUB_SHA: betaSha, GITHUB_REF: 'refs/heads/beta', GITHUB_EVENT_NAME: 'workflow_dispatch' };
  assert.equal(publicationEnvironment(manual, 'beta', betaSha, betaSha).GITHUB_WORKFLOW_REF, manual.GITHUB_WORKFLOW_REF);
});

test('the publication boundary accepts only beta prereleases', () => {
  assert.equal(getPublicationChannel('0.9.0-beta.4', 'beta'), 'beta');
  assert.throws(() => getPublicationChannel('0.9.0', 'beta'), /only.*beta/);
  assert.throws(() => getPublicationChannel('0.9.0-beta.4', 'main'), /only.*beta/);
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
      assert.match(result.stderr, /Public alpha publishes only/);
      assert.doesNotMatch(result.stderr, /ENOENT|Cannot inspect|Publishing .* failed/);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
