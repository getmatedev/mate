import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { assertOidcPublisherEnvironment } from './publisher-environment';
import { RELEASE_PACKAGES } from './release-policy';

const environment = {
  GITHUB_ACTIONS: 'true',
  GITHUB_REPOSITORY: 'getmatedev/mate',
  RELEASE_BRANCH: 'beta',
  GITHUB_REF: 'refs/heads/beta',
  GITHUB_REF_NAME: 'beta',
  GITHUB_EVENT_NAME: 'workflow_dispatch',
  ACTIONS_ID_TOKEN_REQUEST_URL: 'https://example.test/oidc',
  ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'request-token-fixture',
  GITHUB_TOKEN: 'github-api-token-fixture',
};

test('OIDC publication accepts the supported toolchain and GitHub release credentials', () => {
  assert.doesNotThrow(() => assertOidcPublisherEnvironment(environment, 'v22.24.0', '11.21.0'));
  assert.doesNotThrow(() => assertOidcPublisherEnvironment(environment, 'v22.14.0', '11.5.1'));
});

test('OIDC publication rejects local, forked, and incomplete runner environments', () => {
  assert.throws(() => assertOidcPublisherEnvironment({}, 'v22.24.0', '11.21.0'), /GitHub Actions/);
  assert.throws(() => assertOidcPublisherEnvironment({ ...environment, GITHUB_REPOSITORY: 'someone/fork' }, 'v22.24.0', '11.21.0'), /getmatedev\/mate/);
  for (const key of ['ACTIONS_ID_TOKEN_REQUEST_URL', 'ACTIONS_ID_TOKEN_REQUEST_TOKEN']) {
    assert.throws(() => assertOidcPublisherEnvironment({ ...environment, [key]: '' }, 'v22.24.0', '11.21.0'), /id-token: write/);
  }
});

test('OIDC publication cannot silently fall back to an npm token', () => {
  for (const key of ['NPM_TOKEN', 'NODE_AUTH_TOKEN']) {
    assert.throws(() => assertOidcPublisherEnvironment({ ...environment, [key]: 'legacy-token-fixture' }, 'v22.24.0', '11.21.0'), /npm token/);
  }
  assert.equal(environment.GITHUB_TOKEN, 'github-api-token-fixture');
});

test('OIDC readiness accepts native main and rejects unsupported or mismatched branches', () => {
  assert.doesNotThrow(() => assertOidcPublisherEnvironment({ ...environment, RELEASE_BRANCH: 'main', GITHUB_REF: 'refs/heads/main', GITHUB_REF_NAME: 'main' }, 'v22.24.0', '11.21.0'));
  assert.throws(() => assertOidcPublisherEnvironment({ ...environment, RELEASE_BRANCH: 'main' }, 'v22.24.0', '11.21.0'), /native main/);
  for (const branch of ['feature/example', '']) {
    assert.throws(() => assertOidcPublisherEnvironment({ ...environment, RELEASE_BRANCH: branch }, 'v22.24.0', '11.21.0'), /main or beta/);
  }
});

test('OIDC readiness rejects the default-branch workflow_run identity', () => {
  assert.throws(() => assertOidcPublisherEnvironment({ ...environment, GITHUB_EVENT_NAME: 'workflow_run', GITHUB_REF: 'refs/heads/main' }, 'v22.24.0', '11.21.0'), /native beta/);
});

test('OIDC publication enforces documented Node and npm version boundaries', () => {
  for (const node of ['v20.19.0', 'v22.13.9', 'invalid']) {
    assert.throws(() => assertOidcPublisherEnvironment(environment, node, '11.21.0'), /Node/);
  }
  for (const npm of ['10.9.9', '11.5.0', 'invalid']) {
    assert.throws(() => assertOidcPublisherEnvironment(environment, 'v22.24.0', npm), /npm/);
  }
});

test('published packages declare the bound repository and permit provenance', () => {
  const root = path.resolve(import.meta.dir, '../..');
  for (const { name, path: directory } of RELEASE_PACKAGES) {
    const metadata = JSON.parse(readFileSync(path.join(root, directory, 'package.json'), 'utf8'));
    assert.equal(metadata.repository?.url, 'git+https://github.com/getmatedev/mate.git', name);
    assert.notEqual(metadata.publishConfig?.provenance, false, name);
  }
});
