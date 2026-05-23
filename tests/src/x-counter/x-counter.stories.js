import { userEvent, within, expect } from "@storybook/test";

import "./x-counter.mate";

export default {
  title: "Counter",
};

export const Default = () => `<x-counter></x-counter>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-counter");
  const counter = canvasElement.querySelector("x-counter");
  const shadowRoot = counter.shadowRoot ?? counter;
  const button = shadowRoot.querySelector("button");
  const h1 = shadowRoot.querySelector("h1");

  expect(h1).toHaveTextContent("0");

  await userEvent.click(button);

  expect(h1).toHaveTextContent("1");

  await userEvent.click(button);

  expect(h1).toHaveTextContent("2");
};
