import { Default } from './x-props.stories.js';
import { Matec } from '@getmate/mate';

async function parentAndChild() {
  const parent = await render(Default());
  await parent.updateComplete;
  const child = parent.querySelector('[data-testid="bound-child"]');
  await child.updateComplete;
  return { parent, child };
}

describe('public props', () => {
  test('passes strings, references and callbacks from parent to child', async () => {
    const { parent, child } = await parentAndChild();
    expect(child.label).toBe('Clicks & values');
    expect(child.count).toBe(2);
    expect(child.enabled).toBe(false);
    expect(child.data).toBe(parent.data);
    expect(child.items).toBe(parent.items);
    expect(child.onChange).toBe(parent.onChange);
    expect(child.optional).toBeUndefined();
    expect([...child.querySelectorAll('li')].map(item => item.textContent)).toEqual(['1', '2']);
    expect(child.querySelector('[data-testid="after-loop"]')).toHaveTextContent('2');
    expect(child.querySelector('[data-testid="conditional"]')).toHaveTextContent('Clicks & values');

    child.querySelector('[data-testid="child-increment"]').click();
    await parent.updateComplete;
    await child.updateComplete;
    expect(parent.count).toBe(3);
    expect(child.querySelector('[data-testid="count"]')).toHaveTextContent('3');
  });

  test('restores defaults on undefined but preserves null and other falsy values', async () => {
    const { parent, child } = await parentAndChild();
    for (const value of [0, null, '', false, 9, undefined]) {
      parent.count = value;
      await parent.updateComplete;
      await child.updateComplete;
      expect(child.count).toBe(value === undefined ? 7 : value);
    }
    expect(child.getAttribute('count')).toBeNull();
    child.setAttribute('count', '99');
    await child.updateComplete;
    expect(child.count).toBe(7);
  });

  test('caches object defaults per instance and keeps local state independent', async () => {
    const { parent, child } = await parentAndChild();
    const sibling = parent.querySelector('[data-testid="default-child"]');
    await sibling.updateComplete;
    expect(sibling.flag).toBe(true);
    expect(child.flag).toBe(false);
    parent.data = undefined;
    await parent.updateComplete;
    await child.updateComplete;
    const fallback = child.data;
    expect(fallback).toEqual({ value: 10 });
    expect(fallback).not.toBe(sibling.data);
    parent.data = { value: 20 };
    await parent.updateComplete;
    await child.updateComplete;
    parent.data = undefined;
    await parent.updateComplete;
    await child.updateComplete;
    expect(child.data).toBe(fallback);
    child.querySelector('[data-testid="local-increment"]').click();
    await child.updateComplete;
    expect(child.local).toBe(1);
    expect(sibling.local).toBe(0);
  });

  test('reports compile-time ownership errors and recovers on the same WASM instance', async () => {
    const compiler = await Matec();
    expect(() => compiler.compile('let { count } = props()\n<button onclick={count++}>Bad</button>', 'invalid-props'))
      .toThrow(/Mate 2:.*read-only/);
    expect(compiler.compile('let { count = 0 } = props()\n<p>{count}</p>', 'valid-props'))
      .toContain('${this.count}');
  });
});
