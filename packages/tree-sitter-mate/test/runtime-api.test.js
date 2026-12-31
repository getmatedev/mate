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

test('snippet declarations and render calls have structural nodes and captures', async () => {
  const source = "let prefix = 'Hi'\n{#snippet greet(name)}<p>{prefix} {name}</p>{/snippet}\n<section>{@render greet('Ana')}</section>";
  const tree = await parseMate(source);
  const ast = tree.rootNode.toString();
  assert.doesNotMatch(ast, /\(ERROR|\(MISSING/);
  assert.match(ast, /\(snippet_declaration/);
  assert.match(ast, /\(snippet_parameters/);
  assert.match(ast, /\(snippet_render/);
  const captures = await getMateCaptures(source);
  for (const marker of ['{#snippet', '{/snippet}', '{@render']) {
    assert.ok(captures.some(item => item.name === 'keyword' && item.text === marker), marker);
  }
  assert.ok(captures.some(item => item.name === 'function' && item.text === 'greet'));
  assert.ok(captures.some(item => item.name === 'variable.parameter' && item.text === 'name'));
});

test('snippet markers in JavaScript strings do not create template declarations', async () => {
  const source = "const label = '{#snippet fake()} {@render fake()}'\n<p>{label}</p>";
  const tree = await parseMate(source);
  assert.doesNotMatch(tree.rootNode.toString(), /\(ERROR|\(MISSING|\(snippet_declaration|\(snippet_render/);
});

test('invalid snippet structure is rejected', async () => {
  for (const source of [
    '{#snippet greet(name)}<p>{name}</p><section />',
    '<section>{@render}</section>',
    '<section>{@render 42}</section>',
    '<section>{#snippet inner()}<p />{/snippet}</section>',
    '{#snippet greet(name = 1)}<p />{/snippet}<section />',
    '{#snippet greet({ name })}<p />{/snippet}<section />',
    '{#snippet greet(...names)}<p />{/snippet}<section />',
    '{#snippet greet()}<p />{/snippet}',
  ]) {
    const tree = await parseMate(source);
    assert.match(tree.rootNode.toString(), /\(ERROR|\(MISSING/, source);
  }
});

test('snippet boundaries compose with imports, directives and nested expressions', async () => {
  const sources = [
    `<!-- mate:shadow=open -->
import { Card } from './card.mate'
let count = 1
{#snippet row(item, index,)}<p>{#if index}{@render caption(item.name)}{else}{item.name}{/if}</p>{/snippet}
{#snippet caption(value)}{value}{/snippet}
<Card>{@render row({ name: '}' }, count)}</Card>
<!-- mate:shadow=closed -->`,
    '{#snippet list(items)}<ul>{#for item of items}{@render row(item)}{/for}</ul>{/snippet}\n{#snippet row(item)}<li>{item}</li>{/snippet}\n<main>{@render list([1, 2])}</main>',
    "{#snippet привет(имя)}<p>{имя}</p>{/snippet}<main>{@render привет('👋')}</main>",
    '{#snippet empty()}{/snippet}<main>{@render empty()}</main>',
  ];
  for (const source of sources) {
    const tree = await parseMate(source);
    assert.doesNotMatch(tree.rootNode.toString(), /\(ERROR|\(MISSING/, source);
  }
});
