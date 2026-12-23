import { Default } from './x-counter-nested.stories.js';

describe('nested counter interpolation', () => {
  test('lowers the nested expression instead of emitting literal source', async () => {
    const output = await compile('./x-counter-nested.mate');
    expect(output).toContain('<strong>${this.count}</strong>');
    expect(output).not.toContain('<strong>{count}</strong>');
  });

  test('updates the nested value after an interaction', async () => {
    const counter = await render(Default());
    await counter.updateComplete;
    const root = counter.shadowRoot ?? counter;
    expect(root.querySelector('strong')).toHaveTextContent('0');
    root.querySelector('button').click();
    await counter.updateComplete;
    expect(root.querySelector('strong')).toHaveTextContent('1');
  });
});
