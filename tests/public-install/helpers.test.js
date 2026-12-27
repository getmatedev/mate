import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { artifactNames, detectTarget, installEnvironment, parseChecksums } from './helpers.js';

test('public installation targets match the advertised platform and architecture', () => {
  assert.equal(detectTarget('darwin', 'arm64'), 'darwin-arm64');
  assert.equal(detectTarget('linux', 'x64'), 'linux-x64-gnu');
  assert.equal(detectTarget('win32', 'x64'), 'win32-x64-msvc');
  assert.equal(detectTarget('darwin', 'x64'), null);
  assert.equal(detectTarget('linux', 'arm64'), null);
});

test('artifact selection uses exact release versions and platform extensions', () => {
  assert.deepEqual(artifactNames('0.9.0-beta.2', 'win32-x64-msvc'), [
    'matec-v0.9.0-beta.2-win32-x64-msvc.zip',
    'tree-sitter-mate-v0.9.0-beta.2-win32-x64-msvc.zip',
  ]);
  assert.ok(artifactNames('0.9.0', 'darwin-arm64').every((name) => name.endsWith('.tar.gz')));
  for (const version of ['beta', 'latest', '../0.9.0', '0.9.0;exit', '0.9.0-beta.01']) {
    assert.throws(() => artifactNames(version, 'darwin-arm64'), /version/);
  }
  assert.throws(() => artifactNames('0.9.0', 'linux-arm64'), /target/);
});

test('checksum parsing rejects malformed, duplicated, and unsafe entries', () => {
  const hash = 'a'.repeat(64);
  const checksums = parseChecksums(`${hash}  matec.tar.gz\r\n\n`);
  assert.equal(checksums.get('matec.tar.gz'), hash);
  for (const contents of ['', 'bad  matec.tar.gz', `${hash}  ../matec.tar.gz`, `${hash}  matec.tar.gz\n${hash}  matec.tar.gz`]) {
    assert.throws(() => parseChecksums(contents));
  }
});

test('consumer environments isolate configuration and omit registry/repository credentials', () => {
  const original = { PATH: 'tools', NPM_TOKEN: 'fixture', NODE_AUTH_TOKEN: 'fixture', GH_TOKEN: 'fixture', GITHUB_TOKEN: 'fixture' };
  const root = path.resolve('isolated-consumer');
  const env = installEnvironment(original, root);
  assert.equal(env.PATH, original.PATH);
  assert.equal(env.HOME, path.join(root, 'home'));
  assert.equal(env.NPM_CONFIG_USERCONFIG, path.join(root, '.npmrc'));
  for (const key of ['NPM_TOKEN', 'NODE_AUTH_TOKEN', 'GH_TOKEN', 'GITHUB_TOKEN']) assert.equal(env[key], undefined);
  assert.equal(original.NPM_TOKEN, 'fixture');
});
