import test from 'node:test';
import assert from 'node:assert/strict';
import { fileDigest, snapshotDifferences, withMateDependency } from '../scripts/template-source.js';

test('dependency injection preserves canonical metadata and does not mutate it', () => {
  const source = { name: 'mate-app', license: 'MIT', devDependencies: { other: '1.0.0' } };
  const bundled = withMateDependency(source, '0.9.0-beta.1');
  assert.equal(bundled.devDependencies['@getmate/mate'], '^0.9.0-beta.1');
  assert.equal(bundled.devDependencies.other, '1.0.0');
  assert.equal(source.devDependencies['@getmate/mate'], undefined);
  assert.equal(fileDigest('package.json', JSON.stringify(source)), fileDigest('package.json', JSON.stringify(bundled)));
});

test('snapshot comparison detects added, removed, and changed files', () => {
  assert.deepEqual(snapshotDifferences({ a: 'same', b: 'old', c: 'missing' }, { a: 'same', b: 'new', d: 'extra' }), ['b', 'c', 'd']);
});

test('normalization ignores only the injected Mate dependency', () => {
  const source = { name: 'mate-app', license: 'MIT' };
  const bundled = withMateDependency(source, '0.8.0');
  assert.equal(fileDigest('package.json', JSON.stringify(source)), fileDigest('package.json', JSON.stringify(bundled)));
  bundled.license = 'Apache-2.0';
  assert.notEqual(fileDigest('package.json', JSON.stringify(source)), fileDigest('package.json', JSON.stringify(bundled)));
  assert.notEqual(fileDigest('source.png', Buffer.from([0, 1])), fileDigest('source.png', Buffer.from([0, 2])));
});
