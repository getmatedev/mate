import { expect, userEvent } from '@storybook/test';
import './x-snippet-parent.mate';

export default { title: 'Components/Snippet composition' };

export const Default = () => '<x-snippet-parent></x-snippet-parent>';

Default.play = async ({ canvasElement }) => {
  const parent = canvasElement.querySelector('x-snippet-parent');
  await parent.updateComplete;
  const wrapper = parent.querySelector('x-snippet-wrapper');
  await wrapper.updateComplete;
  const leaf = wrapper.querySelector('x-snippet-leaf');
  await leaf.updateComplete;
  const reference = leaf.row;
  expect(leaf.querySelector('[data-testid="capture"]')).toHaveTextContent('Owner:1');
  await userEvent.click(parent.querySelector('[data-testid="change-owner"]'));
  await parent.updateComplete;
  await leaf.updateComplete;
  expect(leaf.row).toBe(reference);
  expect(leaf.querySelector('[data-testid="capture"]')).toHaveTextContent('Changed:1');
  await userEvent.click(leaf.querySelector('[data-testid="bare"]'));
  await parent.updateComplete;
  expect(parent.lastThis).toBe(parent);
  expect(parent.clicks).toBe(1);
  expect(leaf.clicks).toBe(100);
};
