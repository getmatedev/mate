import assert from 'node:assert/strict';
import test from 'node:test';

import { getMateCaptures, parseMate } from '../dist/artifacts/wasm/index.js';

test('parseMate returns a syntax tree', async () => {
  const tree = await parseMate('<div>Hello</div>');

  assert.ok(tree);
  assert.ok(tree.rootNode);
  assert.ok(tree.rootNode.childCount > 0);
});

test('parseMate supports incremental parsing with oldTree', async () => {
  const original = await parseMate('<div>Hello</div>');
  const updated = await parseMate('<div>Hello Mate</div>', { oldTree: original });

  assert.ok(updated);
  assert.ok(updated.rootNode);
  assert.ok(updated.rootNode.childCount > 0);
});

test('getMateCaptures returns normalized captures', async () => {
  const captures = await getMateCaptures('<div class="foo">Hello</div>');

  assert.ok(Array.isArray(captures));
  assert.ok(captures.length > 0);

  const first = captures[0];
  assert.equal(typeof first.name, 'string');
  assert.equal(typeof first.text, 'string');
  assert.equal(typeof first.start, 'number');
  assert.equal(typeof first.end, 'number');
  assert.equal(typeof first.line, 'number');
  assert.equal(typeof first.column, 'number');
});

test('getMateCaptures includes JavaScript injection captures', async () => {
  const captures = await getMateCaptures('const x = 1;\n\n<div>Hello</div>');

  assert.ok(captures.some((capture) => capture.name === 'keyword'));
});

test('getMateCaptures highlights a shadow directive with its original source range', async () => {
  const directive = '<!-- mate:shadow=open -->';
  const captures = await getMateCaptures(`${directive}\n<p>Hello</p>`);
  const capture = captures.find(item => item.name === 'comment' && item.text === directive);
  assert.ok(capture);
  assert.equal(capture.start, 0);
  assert.equal(capture.end, directive.length);
  assert.ok(captures.some(item => item.name === 'tag' && item.text === 'p'));
});
