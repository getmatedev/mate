import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldSkipInstall } from '../scripts/install.js';

test('shouldSkipInstall returns true when env flag is set', () => {
  const result = shouldSkipInstall({
    env: { MATE_SKIP_INSTALL: '1' },
    root: '/tmp/pkg',
    fileExists() {
      return false;
    },
  });

  assert.equal(result, true);
});

test('shouldSkipInstall returns false when force flag is set', () => {
  const root = '/repo/packages/mate';
  const expectedWorkspacePath = '/repo/package.json';

  const result = shouldSkipInstall({
    env: { MATE_FORCE_INSTALL: '1' },
    root,
    fileExists(targetPath) {
      return targetPath === expectedWorkspacePath;
    },
    readFile() {
      return JSON.stringify({ workspaces: ['packages/*'] });
    },
  });

  assert.equal(result, false);
});

test('shouldSkipInstall returns true in workspace context', () => {
  const root = '/repo/packages/mate';
  const expectedWorkspacePath = '/repo/package.json';

  const result = shouldSkipInstall({
    env: {},
    root,
    fileExists(targetPath) {
      return targetPath === expectedWorkspacePath;
    },
    readFile() {
      return JSON.stringify({ workspaces: ['packages/*'] });
    },
  });

  assert.equal(result, true);
});

test('shouldSkipInstall returns false outside workspace context', () => {
  const result = shouldSkipInstall({
    env: {},
    root: '/standalone/node_modules/@getmate/mate',
    fileExists() {
      return false;
    },
  });

  assert.equal(result, false);
});
