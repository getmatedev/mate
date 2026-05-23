import { userEvent, within, expect } from "@storybook/test";

import "./x-toggle-multiline.mate";

export default {
  title: "Toggle multiline",
};

export const Default = () => `<x-toggle-multiline></x-toggle-multiline>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-toggle-multiline");
  const counter = canvasElement.querySelector("x-toggle-multiline");
  await counter.updateComplete;
  const getRenderRoot = () => counter.shadowRoot ?? counter;
  const button = getRenderRoot().querySelector("button");

  const paragraphs = getRenderRoot().querySelectorAll("p")

  expect(paragraphs.length).toBe(2);
  expect(paragraphs[0]).toHaveTextContent("toggle is false 1");
  expect(paragraphs[1]).toHaveTextContent("toggle is false 2");

  await userEvent.click(button);
  await counter.updateComplete;
  
  const paragraphs2 = getRenderRoot().querySelectorAll("p")
  expect(paragraphs2.length).toBe(2);
  expect(paragraphs2[0]).toHaveTextContent("toggle is true 1");
  expect(paragraphs2[1]).toHaveTextContent("toggle is true 2");
};
