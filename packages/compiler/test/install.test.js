import test from 'node:test';
import assert from 'node:assert/strict';
import { artifactExtension, detectTarget } from '../install.js';

test('detectTarget resolves supported targets', () => {
  assert.equal(detectTarget('darwin', 'arm64'), 'darwin-arm64');
  assert.equal(detectTarget('linux', 'x64'), 'linux-x64-gnu');
  assert.equal(detectTarget('win32', 'x64'), 'win32-x64-msvc');
});

test('detectTarget returns null for unsupported target', () => {
  assert.equal(detectTarget('linux', 'arm64'), null);
});

test('artifactExtension maps windows and unix artifacts', () => {
  assert.equal(artifactExtension('win32-x64-msvc'), 'zip');
  assert.equal(artifactExtension('darwin-arm64'), 'tar.gz');
});
