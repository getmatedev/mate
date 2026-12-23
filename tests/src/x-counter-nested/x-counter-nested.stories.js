import { userEvent, expect } from '@storybook/test';
import './x-counter-nested.mate';

export default {
  title: 'Counter/Nested markup',
};

export const Default = () => '<x-counter-nested></x-counter-nested>';

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined('x-counter-nested');
  const counter = canvasElement.querySelector('x-counter-nested');
  await counter.updateComplete;
  const root = counter.shadowRoot ?? counter;
  const value = root.querySelector('strong');
  const button = root.querySelector('button');

  expect(value).toHaveTextContent('0');
  await userEvent.click(button);
  await counter.updateComplete;
  expect(value).toHaveTextContent('1');
  await userEvent.click(button);
  await counter.updateComplete;
  expect(value).toHaveTextContent('2');
};
