import { userEvent, within, expect } from "@storybook/test";

import "./x-toggle-negative.mate";

export default {
  title: "Toggle negative",
};

export const Default = () => `<x-toggle-negative></x-toggle-negative>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-toggle-negative");
  const counter = canvasElement.querySelector("x-toggle-negative");
  await counter.updateComplete;
  const getRenderRoot = () => counter.shadowRoot ?? counter;
  const button = getRenderRoot().querySelector("button");

  expect(getRenderRoot().querySelector("p")).toHaveTextContent("toggle is true");

  await userEvent.click(button);
  await counter.updateComplete;
  expect(getRenderRoot().querySelector("p")).toHaveTextContent("toggle is false");

  await userEvent.click(button);
  await counter.updateComplete;
  expect(getRenderRoot().querySelector("p")).toHaveTextContent("toggle is true");
};
