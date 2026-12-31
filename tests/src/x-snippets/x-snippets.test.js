import { Default } from './x-snippets.stories.js';
import './x-snippet-optional.mate';

async function mounted() {
  const parent = await render(Default());
  await parent.updateComplete;
  const wrapper = parent.querySelector('x-snippet-wrapper');
  await wrapper.updateComplete;
  const leaf = wrapper.querySelector('x-snippet-leaf');
  await leaf.updateComplete;
  return { parent, wrapper, leaf };
}

describe('snippet composition', () => {
  test('optional render calls skip argument side effects until the snippet is present', async () => {
    const component = document.createElement('x-snippet-optional');
    let measurements = 0;
    component.measure = () => { measurements++; return 'Measured'; };
    document.body.append(component);
    try {
      await component.updateComplete;
      expect(measurements).toBe(0);
      component.current = undefined;
      await component.updateComplete;
      expect(measurements).toBe(0);
      component.querySelector('button').click();
      await component.updateComplete;
      expect(measurements).toBe(2);
      expect([...component.querySelectorAll('span')].map(node => node.textContent)).toEqual(['Measured', 'Measured']);
    } finally {
      component.remove();
    }
  });

  test('updates captured state through a forwarding wrapper with stable input identity', async () => {
    const { parent, wrapper, leaf } = await mounted();
    const snippet = leaf.row;
    const capture = leaf.querySelector('[data-testid="capture"]');
    expect(capture).toHaveTextContent('Owner:1');
    expect(snippet).toBe(parent.selected);
    parent.prefix = 'Updated';
    await parent.updateComplete;
    await leaf.updateComplete;
    expect(wrapper.row).toBe(snippet);
    expect(leaf.row).toBe(snippet);
    expect(leaf.querySelector('[data-testid="capture"]')).toBe(capture);
    expect(capture).toHaveTextContent('Updated:1');
    leaf.querySelector('[data-testid="argument"]').click();
    await leaf.updateComplete;
    expect(capture).toHaveTextContent('Updated:2');
    expect(parent.value).toBe(99);
  });

  test('events retain the declaring owner and preserve the original event target', async () => {
    const { parent, leaf } = await mounted();
    const bare = leaf.querySelector('[data-testid="bare"]');
    bare.click();
    await parent.updateComplete;
    await leaf.updateComplete;
    expect(parent.lastThis).toBe(parent);
    expect(parent.lastTarget).toBe(bare);
    for (const name of ['arrow', 'mutation']) {
      leaf.querySelector(`[data-testid="${name}"]`).click();
      await parent.updateComplete;
      await leaf.updateComplete;
    }
    expect(parent.clicks).toBe(3);
    expect(leaf.clicks).toBe(100);
  });

  test('implicit content, fallback and repeated calls preserve native children', async () => {
    const { parent } = await mounted();
    const card = parent.querySelector('[data-testid="card"]');
    const empty = parent.querySelector('[data-testid="empty-card"]');
    await Promise.all([card.updateComplete, empty.updateComplete]);
    expect(card.querySelector('[data-testid="implicit"]')).toHaveTextContent('Owner');
    expect(card.children).toBeInstanceOf(HTMLCollection);
    expect(Object.getOwnPropertyDescriptor(Object.getPrototypeOf(card), 'children')).toBeUndefined();
    expect(card.querySelectorAll('[data-testid="implicit"]')).toHaveLength(1);
    expect(empty.querySelector('[data-testid="fallback"]')).toHaveTextContent('Fallback');
    const instances = parent.querySelectorAll('[data-testid="twice"] [data-testid="capture"]');
    expect(instances).toHaveLength(2);
    expect(instances[0]).not.toBe(instances[1]);
    expect(instances[0]).toHaveTextContent('Owner:2');
    expect(instances[1]).toHaveTextContent('Owner:3');
    card.querySelector('[data-testid="implicit-event"]').click();
    await parent.updateComplete;
    expect(parent.lastThis).toBe(parent);
  });

  test('replacement, absence and undefined defaults use the current content only', async () => {
    const { parent, wrapper, leaf } = await mounted();
    parent.querySelector('[data-testid="replace"]').click();
    await parent.updateComplete;
    await wrapper.updateComplete;
    await leaf.updateComplete;
    expect(leaf.querySelector('[data-testid="capture"]')).toBeNull();
    expect(leaf.querySelector('[data-testid="alternative"]')).toHaveTextContent('Owner:alternative:1');
    parent.selected = null;
    await parent.updateComplete;
    await wrapper.updateComplete;
    await leaf.updateComplete;
    expect(leaf.querySelector('[data-testid="rendered"]').textContent).toBe('');
    parent.selected = undefined;
    await parent.updateComplete;
    await wrapper.updateComplete;
    await leaf.updateComplete;
    expect(leaf.querySelector('[data-testid="default-row"]')).toHaveTextContent('Receiver:1');
  });

  test('disconnected consumers stop updating and reconnect with current captures', async () => {
    const { parent, wrapper, leaf } = await mounted();
    let renders = 0;
    const original = leaf.render.bind(leaf);
    leaf.render = () => { renders++; return original(); };
    parent.visible = false;
    await parent.updateComplete;
    await leaf.updateComplete;
    const removed = renders;
    parent.prefix = 'Reconnected';
    await parent.updateComplete;
    await leaf.updateComplete;
    expect(renders).toBe(removed);
    parent.querySelector('[data-testid="mount"]').append(wrapper);
    await leaf.updateComplete;
    expect(leaf.querySelector('[data-testid="capture"]')).toHaveTextContent('Reconnected:1');
    wrapper.remove();
  });

  test('loop content captures each iteration and generated names remain hygienic', async () => {
    const { parent } = await mounted();
    const cards = [...parent.querySelectorAll('[data-testid="loop-card"]')];
    await Promise.all(cards.map(card => card.updateComplete));
    expect(cards.map(card => card.querySelector('span').textContent)).toEqual(['Owner:A', 'Owner:B']);
    cards[1].querySelector('button').click();
    await parent.updateComplete;
    expect(parent.lastItem).toBe('B');
    parent.items = [{ name: 'C' }, { name: 'D' }];
    await parent.updateComplete;
    await Promise.all(cards.map(card => card.updateComplete));
    expect(cards.map(card => card.querySelector('span').textContent)).toEqual(['Owner:C', 'Owner:D']);
    expect(parent.children).toBeInstanceOf(HTMLCollection);
    expect([...parent.querySelectorAll('[data-testid="html-parameter"]')].map(node => node.textContent)).toEqual(['Value', 'Local']);
    expect([...parent.querySelectorAll('[data-testid="tree-label"]')].map(node => node.textContent)).toEqual(['Outer', 'Inner']);
  });

  test('switching producer releases stale capture subscriptions', async () => {
    const { parent, wrapper, leaf } = await mounted();
    const other = document.createElement('x-snippet-parent');
    document.body.append(other);
    await other.updateComplete;
    other.prefix = 'Other';
    await other.updateComplete;
    parent.selected = other.selected;
    await parent.updateComplete;
    await wrapper.updateComplete;
    await leaf.updateComplete;
    let renders = 0;
    const original = leaf.render.bind(leaf);
    leaf.render = () => { renders++; return original(); };
    parent.prefix = 'Old producer';
    await parent.updateComplete;
    await leaf.updateComplete;
    expect(renders).toBe(0);
    expect(leaf.querySelector('[data-testid="capture"]')).toHaveTextContent('Other:1');
    other.prefix = 'Current producer';
    await other.updateComplete;
    await leaf.updateComplete;
    expect(renders).toBe(1);
    expect(leaf.querySelector('[data-testid="capture"]')).toHaveTextContent('Current producer:1');
    other.remove();
  });
});
