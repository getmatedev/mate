import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  canPromoteToMain,
  createReleaseInventory,
  getReleaseChannel,
  shouldRelease,
  synchronizePackage,
} from './release-policy';

test('stable and beta versions use distinct publication channels', () => {
  assert.equal(getReleaseChannel('0.9.0'), 'latest');
  assert.equal(getReleaseChannel('0.9.0-beta.1'), 'beta');
  for (const value of ['', 'v0.9.0', '0.9.0-alpha.1', '0.9.0-beta.01', '0.9.0;exit']) {
    assert.throws(() => getReleaseChannel(value));
  }
});

test('public alpha releases accept beta heads and reject main for both triggers', () => {
  assert.equal(shouldRelease('workflow_run', 'beta', 'current', 'current'), true);
  assert.equal(shouldRelease('workflow_run', 'beta', 'stale', 'current'), false);
  assert.equal(shouldRelease('workflow_dispatch', 'beta', 'selected', 'current'), true);
  for (const branch of ['main', 'feature/public-alpha', '']) {
    assert.equal(shouldRelease('workflow_run', branch, 'same', 'same'), false);
    assert.equal(shouldRelease('workflow_dispatch', branch, 'same', 'same'), false);
  }
  assert.equal(shouldRelease('workflow_run', 'feature/public-alpha', 'same', 'same'), false);
  assert.equal(shouldRelease('pull_request', 'main', 'same', 'same'), false);
  assert.equal(shouldRelease('workflow_run', 'beta', '', ''), false);
});

test('main promotions require the beta branch from the same repository', () => {
  assert.equal(canPromoteToMain('main', 'beta', 'getmatedev/mate', 'getmatedev/mate'), true);
  assert.equal(canPromoteToMain('main', 'feature/example', 'getmatedev/mate', 'getmatedev/mate'), false);
  assert.equal(canPromoteToMain('main', 'beta', 'someone/fork', 'getmatedev/mate'), false);
});

test('automatic dispatch must still point to the exact tested beta head', () => {
  assert.equal(shouldRelease('workflow_dispatch', 'beta', 'tested', 'tested', 'tested'), true);
  assert.equal(shouldRelease('workflow_dispatch', 'beta', 'new-head', 'new-head', 'tested'), false);
  assert.equal(shouldRelease('workflow_dispatch', 'beta', 'tested', 'new-head', 'tested'), false);
  assert.equal(shouldRelease('workflow_dispatch', 'main', 'tested', 'tested', 'tested'), false);
});

test('workspace release synchronization pins internal dependencies without mutating input', () => {
  const input = { version: '0.8.0', dependencies: { '@getmate/compiler': '*', lit: '^3.3.1' } };
  const result = synchronizePackage(input, '0.9.0-beta.1', new Set(['@getmate/compiler']));
  assert.deepEqual(result, {
    version: '0.9.0-beta.1',
    dependencies: { '@getmate/compiler': '0.9.0-beta.1', lit: '^3.3.1' },
  });
  assert.equal(input.dependencies['@getmate/compiler'], '*');
});

test('release inventory describes every native target and the canonical starter', () => {
  const targets = ['win32-x64-msvc', 'darwin-arm64', 'linux-x64-gnu'];
  const template = { version: '0.1.0', revision: 'abc123', repository: 'getmatedev/templates' };
  const inventory = createReleaseInventory('0.9.0-beta.1', targets, template);
  assert.equal(inventory.channel, 'beta');
  assert.equal(inventory.packages.length, 6);
  assert.equal(inventory.assets.length, 7);
  assert.ok(inventory.assets.some((asset) => asset.file === 'matec-v0.9.0-beta.1-win32-x64-msvc.zip'));
  assert.ok(inventory.assets.every((asset) => asset.url.includes('/releases/download/v0.9.0-beta.1/')));
  assert.deepEqual(inventory.template, template);
  assert.throws(() => createReleaseInventory('0.9.0', ['darwin-arm64'], template));
});
