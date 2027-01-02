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
  const result = parseCliArgs(['build', '--mode', 'production']);

  assert.deepEqual(result, {
    type: 'js-command',
    command: 'build',
    args: ['--mode', 'production'],
  });
});

test('parses view command as known js command', () => {
  const result = parseCliArgs(['view', 'component.mate']);

  assert.deepEqual(result, {
    type: 'js-command',
    command: 'view',
    args: ['component.mate'],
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

test('manifest delegates native flags while preserving filenames and options', () => {
  assert.deepEqual(parseCliArgs(['manifest', 'src/my card.mate', '--output', 'metadata.json']), {
    type: 'delegate', args: ['--manifest', 'src/my card.mate', '--output', 'metadata.json'],
  });
  assert.deepEqual(parseCliArgs(['manifest', '--', '-card.mate']), {
    type: 'delegate', args: ['--manifest', '--', '-card.mate'],
  });
  assert.deepEqual(parseCliArgs(['manifest']), { type: 'delegate', args: ['--manifest'] });
  assert.deepEqual(parseCliArgs(['manifest.mate']), { type: 'delegate', args: ['manifest.mate'] });
});

test('project checks preserve directory paths and repeated exclusions for native delegation', () => {
  for (const input of ['.', 'src/', './build', 'project with spaces']) {
    const args = [input, '--check', '--json', '--exclude', 'fixtures', '--exclude', 'src/generated'];
    assert.deepEqual(parseCliArgs(args), { type: 'delegate', args });
  }
  assert.deepEqual(parseCliArgs(['build', '--mode', 'production']), {
    type: 'js-command', command: 'build', args: ['--mode', 'production'],
  });
});

test('graph inspection preserves file-first flags and filenames for native delegation', () => {
  const args = ['src/graph with spaces.mate', '--graph', '--json'];
  assert.deepEqual(parseCliArgs(args), { type: 'delegate', args });
});

test('global guidance flags delegate to the compiler without introducing workflow commands', () => {
  for (const args of [['--skills'], ['--skills', '--json'], ['--skill', 'language'], ['--skill', 'graph', '--json']]) {
    assert.deepEqual(parseCliArgs(args), { type: 'delegate', args });
  }
});

test('repair planning preserves file-first native arguments', () => {
  const args = ['src/card with spaces.mate', '--repair-plan', '--json'];
  assert.deepEqual(parseCliArgs(args), { type: 'delegate', args });
});
