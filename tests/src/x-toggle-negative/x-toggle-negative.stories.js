import { userEvent, within, expect } from "@storybook/test";

import "./x-toggle-negative.mate";

export default {
  title: "Toggle negative",
};

export const Default = () => `<x-toggle-negative></x-toggle-negative>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-toggle-negative");
  const counter = canvasElement.querySelector("x-toggle-negative");
  const shadowRoot = counter.shadowRoot ?? counter;
  const button = shadowRoot.querySelector("button");

  expect(shadowRoot.querySelector("p")).toHaveTextContent("toggle is true");

  await userEvent.click(button);
  expect(shadowRoot.querySelector("p")).toHaveTextContent("toggle is false");

  await userEvent.click(button);
  expect(shadowRoot.querySelector("p")).toHaveTextContent("toggle is true");
};
