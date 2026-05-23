import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCliArgs } from '../bin/cli-router.js';

test('parses version command', () => {
  const result = parseCliArgs(['version']);
  assert.deepEqual(result, { type: 'version' });
});

test('parses version aliases', () => {
  assert.deepEqual(parseCliArgs(['--version']), { type: 'version' });
  assert.deepEqual(parseCliArgs(['-V']), { type: 'version' });
});

test('parses known js commands', () => {
  const result = parseCliArgs(['run', 'component.mate', '--out', 'component.js']);

  assert.deepEqual(result, {
    type: 'js-command',
    command: 'run',
    args: ['component.mate', '--out', 'component.js'],
  });
});

test('delegates unknown commands and passthrough args', () => {
  const result = parseCliArgs(['compile', '--foo']);

  assert.deepEqual(result, {
    type: 'delegate',
    args: ['compile', '--foo'],
  });
});

test('delegates empty argv', () => {
  const result = parseCliArgs([]);

  assert.deepEqual(result, {
    type: 'delegate',
    args: [],
  });
});
