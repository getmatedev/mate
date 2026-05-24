import test from 'node:test';
import assert from 'node:assert/strict';
import {
  artifactExtension,
  detectTarget,
  nativeBinaryName,
  releaseArtifactName,
  resolveInstallSource,
} from '../install.js';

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

test('nativeBinaryName resolves matec executable name by platform', () => {
  assert.equal(nativeBinaryName('win32'), 'matec.exe');
  assert.equal(nativeBinaryName('darwin'), 'matec');
});

test('releaseArtifactName uses matec release prefix', () => {
  assert.equal(releaseArtifactName('0.7.0', 'darwin-arm64'), 'matec-v0.7.0-darwin-arm64.tar.gz');
  assert.equal(releaseArtifactName('0.7.0', 'win32-x64-msvc'), 'matec-v0.7.0-win32-x64-msvc.zip');
});

test('resolveInstallSource honors explicit source', () => {
  assert.equal(resolveInstallSource({ installSource: 'bundled', hasBundledBinary: false }), 'bundled');
  assert.equal(resolveInstallSource({ installSource: 'remote', hasBundledBinary: true }), 'remote');
});

test('resolveInstallSource defaults to bundled with binary present', () => {
  assert.equal(resolveInstallSource({ installSource: undefined, hasBundledBinary: true }), 'bundled');
});

test('resolveInstallSource falls back to remote without bundled binary', () => {
  assert.equal(resolveInstallSource({ installSource: undefined, hasBundledBinary: false }), 'remote');
});
