import test from 'node:test';
import assert from 'node:assert/strict';
import { rewriteCompiledComponent, normalizeShadowMode, applyProjectShadowMode } from '../index.js';

test('rewrites compile output to runtime registration model', () => {
  const input = `import { html, LitElement } from 'lit';

class HelloWorld extends LitElement {
  render() {
    return html\`<p>Hello</p>\`;
  }
}

customElements.define('hello-world', HelloWorld);
`;

  const output = rewriteCompiledComponent(input);

  assert.match(output, /export const tagName = 'hello-world';/);
  assert.match(output, /export const componentClass = HelloWorld;/);
  assert.match(output, /import \{ defineComponent \} from 'virtual:mate-runtime';/);
  assert.match(output, /defineComponent\(tagName, HelloWorld\);/);
  assert.match(output, /import\.meta\.hot\.accept\(/);
  assert.doesNotMatch(output, /customElements\.define\(/);
});

test('keeps code unchanged when no custom element define exists', () => {
  const input = `export const foo = 1;`;
  const output = rewriteCompiledComponent(input);
  assert.equal(output, input);
});

test('prefixes invalid custom element names generated from file names', () => {
  const input = `import { html, LitElement } from 'lit';

class App extends LitElement {
  render() {
    return html\`<p>App</p>\`;
  }
}

customElements.define('app', App);
`;

  const output = rewriteCompiledComponent(input);

  assert.match(output, /export const tagName = 'm-app';/);
  assert.match(output, /defineComponent\(tagName, App\);/);
});

test('rewrites named Mate component imports and PascalCase usage', () => {
  const input = `import { html, LitElement } from 'lit';
import { Counter } from './counter.mate';

class App extends LitElement {
  render() {
    return html\`<main><Counter /></main>\`;
  }
}

customElements.define('app', App);
`;

  const output = rewriteCompiledComponent(input);

  assert.match(output, /import '\.\/counter\.mate';/);
  assert.match(output, /<m-counter><\/m-counter>/);
  assert.match(output, /export const tagName = 'm-app';/);
});

test('rewrites named Mate imports with alias and usage', () => {
  const input = `import { html, LitElement } from 'lit';
import { Counter as Clicker } from './counter.mate';

class App extends LitElement {
  render() {
    return html\`<main><Clicker /></main>\`;
  }
}

customElements.define('app', App);
`;

  const output = rewriteCompiledComponent(input);

  assert.match(output, /import '\.\/counter\.mate';/);
  assert.match(output, /<m-counter><\/m-counter>/);
  assert.doesNotMatch(output, /<Clicker\s*\/>/);
});

test('rewrites nested Mate component usage inside another Mate component', () => {
  const input = `import { html, LitElement } from 'lit';
import { Badge } from './badge.mate';

class Counter extends LitElement {
  render() {
    return html\`<section><Badge /></section>\`;
  }
}

customElements.define('counter', Counter);
`;

  const output = rewriteCompiledComponent(input);

  assert.match(output, /import '\.\/badge\.mate';/);
  assert.match(output, /<m-badge><\/m-badge>/);
  assert.match(output, /export const tagName = 'm-counter';/);
  assert.doesNotMatch(output, /<Badge\s*\/>/);
});

test('normalizes valid and invalid shadow modes', () => {
  assert.equal(normalizeShadowMode('open'), 'open');
  assert.equal(normalizeShadowMode('CLOSED'), 'closed');
  assert.equal(normalizeShadowMode(' none '), 'none');
  assert.equal(normalizeShadowMode('invalid-value'), 'none');
  assert.equal(normalizeShadowMode(undefined), null);
});

test('applies project shadow mode marker to source', () => {
  const source = '<p>Hello</p>';
  const withShadow = applyProjectShadowMode(source, 'open');

  assert.match(withShadow, /^<!-- mate:shadow=open -->/);
  assert.match(withShadow, /<p>Hello<\/p>/);
});

test('keeps source unchanged when project shadow mode is unset', () => {
  const source = '<p>Hello</p>';
  const withoutShadow = applyProjectShadowMode(source, null);

  assert.equal(withoutShadow, source);
});
