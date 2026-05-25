import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectTarget,
  resolveMatecBinaryPath,
  hasExecutableAccess,
} from '../bin/runtime-delegate.js';

test('detectTarget maps supported runtimes', () => {
  assert.equal(detectTarget({ platform: 'darwin', arch: 'arm64' }), 'darwin-arm64');
  assert.equal(detectTarget({ platform: 'linux', arch: 'x64' }), 'linux-x64-gnu');
  assert.equal(detectTarget({ platform: 'win32', arch: 'x64' }), 'win32-x64-msvc');
});

test('detectTarget returns null for unsupported runtime', () => {
  assert.equal(detectTarget({ platform: 'darwin', arch: 'x64' }), null);
  assert.equal(detectTarget({ platform: 'linux', arch: 'arm64' }), null);
});

test('resolveMatecBinaryPath returns vendor path for supported target', () => {
  const linuxPath = resolveMatecBinaryPath({
    packageRoot: '/repo/packages/mate',
    platform: 'linux',
    arch: 'x64',
  });
  assert.equal(linuxPath, '/repo/packages/mate/vendor/linux-x64-gnu/matec');

  const windowsPath = resolveMatecBinaryPath({
    packageRoot: '/repo/packages/mate',
    platform: 'win32',
    arch: 'x64',
  });
  assert.equal(windowsPath, '/repo/packages/mate/vendor/win32-x64-msvc/matec.exe');
});

test('resolveMatecBinaryPath returns null for unsupported target', () => {
  const result = resolveMatecBinaryPath({
    packageRoot: '/repo/packages/mate',
    platform: 'linux',
    arch: 'arm64',
  });

  assert.equal(result, null);
});

test('hasExecutableAccess returns true when access check passes', () => {
  const result = hasExecutableAccess('/repo/bin/matec', () => {});
  assert.equal(result, true);
});

test('hasExecutableAccess returns false when access check fails', () => {
  const result = hasExecutableAccess('/repo/bin/matec', () => {
    throw new Error('no access');
  });

  assert.equal(result, false);
});
