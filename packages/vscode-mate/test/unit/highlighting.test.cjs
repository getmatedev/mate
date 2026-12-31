'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test, before, after } = require('node:test');
const { Registry, INITIAL, parseRawGrammar } = require('vscode-textmate');
const oniguruma = require('vscode-oniguruma');

let registry;
let grammar;
before(async () => {
  const bytes = readFileSync(require.resolve('vscode-oniguruma/release/onig.wasm'));
  await oniguruma.loadWASM(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
  const filename = path.resolve(__dirname, '../../grammars/mate.tmLanguage.json');
  registry = new Registry({
    onigLib: Promise.resolve({
      createOnigScanner: patterns => new oniguruma.OnigScanner(patterns),
      createOnigString: value => new oniguruma.OnigString(value),
    }),
    loadGrammar: async scope => scope === 'source.mate' ? parseRawGrammar(readFileSync(filename, 'utf8'), filename) : null,
  });
  grammar = await registry.loadGrammar('source.mate');
});
after(() => registry?.dispose());

function tokens(source) {
  let state = INITIAL;
  return source.split('\n').flatMap(line => {
    const result = grammar.tokenizeLine(line, state);
    state = result.ruleStack;
    return result.tokens.map(token => ({ text: line.slice(token.startIndex, token.endIndex), scopes: token.scopes }));
  });
}

test('TextMate highlights multiline snippet parameters, Unicode names and optional render calls', () => {
  const values = tokens('{#snippet привет(\n  имя, item\n)}<p>{имя}</p>{/snippet}\n<main>{@render привет?.("Ana", 1)}</main>');
  const has = (text, scope) => values.some(token => token.text === text && token.scopes.includes(scope));
  assert.ok(has('{#snippet', 'keyword.control.snippet.mate'));
  assert.ok(has('привет', 'entity.name.function.mate'));
  assert.ok(has('имя', 'variable.parameter.mate'));
  assert.ok(has('item', 'variable.parameter.mate'));
  assert.ok(has('{/snippet}', 'keyword.control.snippet.mate'));
  assert.ok(has('{@render', 'keyword.control.snippet.mate'));
  assert.ok(has('?.', 'keyword.operator.mate'));
  assert.ok(has('main', 'entity.name.tag.mate'));
});

test('TextMate does not interpret snippet markers inside quoted strings or comments', () => {
  for (const source of [
    'const text = "{#snippet fake()} {@render fake()}"',
    "const text = '{@render fake()}'",
    'const text = `{@render fake()}`',
    '// {#snippet fake()} {@render fake()}',
    '/* {#snippet fake()}\n{@render fake()} */',
    '{! {@render fake()} }',
    '<!-- mate:shadow=none {@render fake()} -->',
  ]) {
    assert.ok(tokens(source).every(token => !token.scopes.includes('keyword.control.snippet.mate')), source);
  }
});
