'use strict';

const assert = require('node:assert/strict');
const { test, before } = require('node:test');
const { loadAnalyzer } = require('../../load-analyzer.cjs');
const { completions, definition, hover, diagnostics } = require('../../language-service.cjs');

let analyze;
before(async () => { analyze = await loadAnalyzer(); });

function cursor(marked) {
  const offset = marked.indexOf('|');
  const lines = marked.slice(0, offset).split('\n');
  return { source: marked.replace('|', ''), position: { line: lines.length - 1, character: lines[lines.length - 1].length } };
}

const snippet = '{#snippet heading(name)}<h2>{name}</h2>{/snippet}\n';

test('render completion uses real compiler symbols even with incomplete input', () => {
  const { source, position } = cursor(`${snippet}<main>{@render he|`);
  const items = completions(source, position, analyze(source), {});
  const heading = items.find(item => item.label === 'heading');
  assert.ok(heading);
  assert.equal(heading.insertText, 'heading(${1:name})');
});

test('template completions ignore strings, comments, regular expressions and JavaScript comparisons', () => {
  for (const marked of [
    `const text = '{@render he|}'\n${snippet}<p />`,
    `// {@render he|}\n${snippet}<p />`,
    `const pattern = /\\{@render he|/\n${snippet}<p />`,
    `const text = \`{@render he|}\`\n${snippet}<p />`,
    `import Card from './card.mate'\nlet value = 1 < Card |\n<p />`,
  ]) {
    const { source, position } = cursor(marked);
    const imported = { Card: { uri: 'file:///card.mate', analysis: analyze('let { heading } = props()\n<p />') } };
    assert.deepEqual(completions(source, position, analyze(source), imported), [], marked);
  }
});

test('imported renderable props complete and navigate to their declarations', () => {
  const child = "let { heading, children } = props()\n<article>{@render heading?.('Profile')}{@render children?.()}</article>";
  const imported = { Card: { uri: 'file:///card.mate', analysis: analyze(child) } };
  const first = cursor(`import Card from './card.mate'\n${snippet}<Card he| />`);
  const items = completions(first.source, first.position, analyze(first.source), imported);
  assert.ok(items.some(item => item.label === 'heading' && item.insertText === 'heading={${1}}'));
  const second = cursor(`import Card from './card.mate'\n${snippet}<Card hea|ding={heading} />`);
  const target = definition(second.position, analyze(second.source), imported);
  assert.equal(target.uri, 'file:///card.mate');
  assert.equal(target.range.start.line, 0);
});

test('snippet references and Unicode parameter references navigate within their lexical scope', () => {
  const local = cursor(`${snippet}<main>{@render hea|ding('Ana')}</main>`);
  const info = analyze(local.source);
  assert.equal(definition(local.position, info, {}).range.start.line, 0);
  assert.match(hover(local.position, info, {}).text, /heading\(name\)/);
  const parameter = cursor('{#snippet привет(имя)}<p>👋 {им|я}</p>{/snippet}<main />');
  const target = definition(parameter.position, analyze(parameter.source), {});
  assert.equal(target.range.start.character, '{#snippet привет('.length);
});

test('render completions respect parameter shadowing and do not leak snippet-local parameters', () => {
  const local = cursor('{#snippet row()}<p />{/snippet}\n{#snippet wrapper(row)}{@render ro|}{/snippet}\n<main />');
  const item = completions(local.source, local.position, analyze(local.source), {}).find(value => value.label === 'row');
  assert.equal(item.kind, 'parameter');
  assert.equal(item.insertText, 'row');
  const outside = cursor(`${snippet}<main>{@render na|}</main>`);
  assert.deepEqual(completions(outside.source, outside.position, analyze(outside.source), {}), []);
});

test('unknown renderable inputs warn only for known valid Mate contracts', () => {
  const source = `import Card from './card.mate'\n${snippet}<Card footer={heading} />`;
  const info = analyze(source);
  const imported = { Card: { uri: 'file:///card.mate', analysis: analyze('let { heading } = props()\n<article>{@render heading?.()}</article>') } };
  assert.ok(diagnostics(info, imported).some(item => item.severity === 'warning' && /footer/.test(item.message)));
  assert.equal(diagnostics(info, {}).length, 0);
  imported.Card.analysis = analyze('let { heading } = props()');
  assert.equal(diagnostics(info, imported).length, 0);
});

test('compiler diagnostics retain errors and optional render inputs remain ordinary props', () => {
  const result = diagnostics(analyze('<main>{@render missing()}</main>'), {});
  assert.equal(result[0].severity, 'error');
  assert.match(result[0].message, /unknown/);
  assert.deepEqual(diagnostics(analyze('let { children } = props()\n<main>{@render children?.()}</main>'), {}), []);
});
