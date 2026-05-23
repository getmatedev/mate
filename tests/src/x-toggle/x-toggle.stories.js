import { userEvent, within, expect } from "@storybook/test";

import "./x-toggle.mate";

export default {
  title: "Toggle",
};

export const Default = () => `<x-toggle></x-toggle>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-toggle");
  const counter = canvasElement.querySelector("x-toggle");
  await counter.updateComplete;
  const getRenderRoot = () => counter.shadowRoot ?? counter;
  const button = getRenderRoot().querySelector("button");

  expect(getRenderRoot().querySelector("p")).toHaveTextContent("toggle is false");

  await userEvent.click(button);
  await counter.updateComplete;
  expect(getRenderRoot().querySelector("p")).toHaveTextContent("toggle is true");

  await userEvent.click(button);
  await counter.updateComplete;
  expect(getRenderRoot().querySelector("p")).toHaveTextContent("toggle is false");
};
