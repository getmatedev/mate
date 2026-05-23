import { userEvent, within, expect } from "@storybook/test";

import "./x-toggle-multiline.mate";

export default {
  title: "Toggle multiline",
};

export const Default = () => `<x-toggle-multiline></x-toggle-multiline>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-toggle-multiline");
  const counter = canvasElement.querySelector("x-toggle-multiline");
  const shadowRoot = counter.shadowRoot ?? counter;
  const button = shadowRoot.querySelector("button");

  const paragraphs = shadowRoot.querySelectorAll("p")

  expect(paragraphs.length).toBe(2);
  expect(paragraphs[0]).toHaveTextContent("toggle is false 1");
  expect(paragraphs[1]).toHaveTextContent("toggle is false 2");

  await userEvent.click(button);
  
  const paragraphs2 = shadowRoot.querySelectorAll("p")
  expect(paragraphs2.length).toBe(2);
  expect(paragraphs2[0]).toHaveTextContent("toggle is true 1");
  expect(paragraphs2[1]).toHaveTextContent("toggle is true 2");
};
