'use strict';

const assert = require('node:assert/strict');
const { test, before } = require('node:test');
const { loadCompiler } = require('../../load-compiler.cjs');
const { completions, definition, hover, diagnostics, diagnosticPresentation } = require('../../language-service.cjs');

let analyze;
let check;
before(async () => { ({ analyze, check } = await loadCompiler()); });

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
  const report = check(source);
  assert.ok(diagnostics(info, imported, report).some(item => item.severity === 'warning' && /footer/.test(item.message)));
  assert.equal(diagnostics(info, {}, report).length, 0);
  imported.Card.analysis = analyze('let { heading } = props()');
  assert.equal(diagnostics(info, imported, report).length, 0);
});

test('compiler diagnostics retain errors and optional render inputs remain ordinary props', () => {
  const source = '<main>{@render missing()}</main>';
  const result = diagnostics(analyze(source), {}, check(source));
  assert.equal(result[0].severity, 'error');
  assert.equal(result[0].code, 'MATE_RENDER_UNKNOWN');
  assert.match(result[0].message, /unknown/);
  const valid = 'let { children } = props()\n<main>{@render children?.()}</main>';
  assert.deepEqual(diagnostics(analyze(valid), {}, check(valid)), []);
});

test('compiler errors use checker codes and full UTF-16 spans without legacy duplicates', () => {
  for (const newline of ['\n', '\r\n']) {
    const source = `let { value } = props()${newline}<button data-label="👋" onclick={value++}>{value}</button>`;
    const report = check(source, 'card.mate');
    const items = diagnostics(analyze(source), {}, report);
    assert.deepEqual(items, report.diagnostics);
    assert.equal(items.length, 1);
    assert.equal(items[0].code, 'MATE_PROP_READONLY');
    assert.deepEqual(items[0].range, { start: { line: 1, character: 33 }, end: { line: 1, character: 38 } });
  }
});

test('missing tokens and operational diagnostics preserve empty or absent ranges', () => {
  for (const [source, file] of [['', undefined], ['<p />', 'bad\0file'], ['<p>\0</p>', undefined]]) {
    const report = check(source, file);
    assert.deepEqual(diagnostics(analyze(source), {}, report), report.diagnostics);
  }
});

test('document-level Problems anchors do not claim a source location or mutate the report', () => {
  const item = check('<p />', 'bad\0file').diagnostics[0];
  const value = diagnosticPresentation(item);
  assert.equal(item.range, null);
  assert.equal(value.code, 'MATE_INPUT_FILE');
  assert.deepEqual(value.range, { start: { line: 0, character: 0 }, end: { line: 0, character: 0 } });
  assert.equal(value.message, `${item.message} (no source location)`);
  const empty = check('').diagnostics[0];
  assert.deepEqual(diagnosticPresentation(empty), empty);
});

test('compiler errors coexist with independent editorial warnings without assigning warning codes', () => {
  const source = `import Card from './card.mate'\n${snippet}<main><Card footer={heading} />{@render missing()}</main>`;
  const child = 'let { heading } = props()\n<article>{@render heading?.()}</article>';
  const imported = { Card: { uri: 'file:///card.mate', analysis: analyze(child) } };
  const items = diagnostics(analyze(source), imported, check(source));
  assert.equal(items.filter(item => item.severity === 'error').length, 1);
  assert.equal(items[0].code, 'MATE_RENDER_UNKNOWN');
  const warning = items.find(item => item.severity === 'warning');
  assert.match(warning.message, /footer/);
  assert.equal(warning.code, undefined);
});
