import { userEvent, expect } from '@storybook/test';
import './x-props-parent.mate';

export default {
  title: 'Components/Public props',
};

export const Default = () => '<x-props-parent></x-props-parent>';

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined('x-props-parent');
  await customElements.whenDefined('x-props-child');
  const parent = canvasElement.querySelector('x-props-parent');
  await parent.updateComplete;
  const child = parent.querySelector('[data-testid="bound-child"]');
  const fallback = parent.querySelector('[data-testid="default-child"]');
  await Promise.all([child.updateComplete, fallback.updateComplete]);
  const value = child.querySelector('[data-testid="count"]');

  expect(child.querySelector('h2')).toHaveTextContent('Clicks & values');
  expect(value).toHaveTextContent('2');
  expect(child.enabled).toBe(false);
  expect(child.data).toBe(parent.data);
  expect(child.items).toBe(parent.items);
  expect(child.onChange).toBe(parent.onChange);
  expect(child.getAttribute('count')).toBe(null);
  expect(fallback.count).toBe(7);
  expect(fallback.flag).toBe(true);
  expect(child.flag).toBe(false);
  expect(child.querySelector('[data-testid="conditional"]')).toHaveTextContent('Clicks & values');
  expect([...child.querySelectorAll('li')].map(item => item.textContent)).toEqual(['1', '2']);
  expect(child.querySelector('[data-testid="after-loop"]')).toHaveTextContent('2');

  await userEvent.click(parent.querySelector('[data-testid="parent-increment"]'));
  await parent.updateComplete;
  await child.updateComplete;
  expect(value).toHaveTextContent('3');

  await userEvent.click(child.querySelector('[data-testid="child-increment"]'));
  await parent.updateComplete;
  await child.updateComplete;
  expect(parent.count).toBe(4);
  expect(value).toHaveTextContent('4');

  await userEvent.click(parent.querySelector('[data-testid="reset"]'));
  await parent.updateComplete;
  await child.updateComplete;
  expect(value).toHaveTextContent('7');
  expect(child.enabled).toBe(true);
  expect(child.querySelector('[data-testid="data"]')).toHaveTextContent('10');
  expect(child.data).not.toBe(fallback.data);

  await userEvent.click(child.querySelector('[data-testid="local-increment"]'));
  await child.updateComplete;
  expect(child.local).toBe(1);
  expect(fallback.local).toBe(0);
};
