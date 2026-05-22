import test from 'node:test';
import assert from 'node:assert/strict';
import { rewriteCompiledComponent } from '../index.js';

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
