import test from 'node:test';
import assert from 'node:assert/strict';
import matePackageJson from '../package.json' with { type: 'json' };
import { Matec as CompilerMatec } from '@getmate/compiler';
import { Matec, version } from '../index.js';

test('programmatic api exports compiler Matec runtime', () => {
  assert.equal(Matec, CompilerMatec);
});

test('programmatic api exposes package version', () => {
  assert.equal(version, matePackageJson.version);
});
