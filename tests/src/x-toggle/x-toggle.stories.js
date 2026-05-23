import { userEvent, within, expect } from "@storybook/test";

import "./x-toggle.mate";

export default {
  title: "Toggle",
};

export const Default = () => `<x-toggle></x-toggle>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-toggle");
  const counter = canvasElement.querySelector("x-toggle");
  const shadowRoot = counter.shadowRoot ?? counter;
  const button = shadowRoot.querySelector("button");

  expect(shadowRoot.querySelector("p")).toHaveTextContent("toggle is false");

  await userEvent.click(button);
  expect(shadowRoot.querySelector("p")).toHaveTextContent("toggle is true");

  await userEvent.click(button);
  expect(shadowRoot.querySelector("p")).toHaveTextContent("toggle is false");
};
