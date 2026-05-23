import { userEvent, within, expect } from "@storybook/test";

import "./x-counter.mate";

export default {
  title: "Counter",
};

export const Default = () => `<x-counter></x-counter>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-counter");
  const counter = canvasElement.querySelector("x-counter");
  await counter.updateComplete;
  const getRenderRoot = () => counter.shadowRoot ?? counter;
  const button = getRenderRoot().querySelector("button");
  const h1 = getRenderRoot().querySelector("h1");

  expect(h1).toHaveTextContent("0");

  await userEvent.click(button);
  await counter.updateComplete;

  expect(h1).toHaveTextContent("1");

  await userEvent.click(button);
  await counter.updateComplete;

  expect(h1).toHaveTextContent("2");
};
