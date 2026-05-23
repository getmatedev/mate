import { userEvent, within, expect } from "@storybook/test";

import "./x-toggle-multiline-else-if.mate";

export default {
  title: "Toggle multiline else if",
};

export const Default = () => `<x-toggle-multiline-else-if></x-toggle-multiline-else-if>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-toggle-multiline-else-if");
  const counter = canvasElement.querySelector("x-toggle-multiline-else-if");
  const shadowRoot = counter.shadowRoot ?? counter;
  const button = shadowRoot.querySelector("button");

  const paragraphs = shadowRoot.querySelectorAll("p")

  expect(paragraphs.length).toBe(1);
  expect(paragraphs[0]).toHaveTextContent("Else-if condition is true");

  await userEvent.click(button);
  
  const paragraphs2 = shadowRoot.querySelectorAll("p")
  
  expect(paragraphs2.length).toBe(2);
  expect(paragraphs2[0]).toHaveTextContent("Toggle is true - block 1");
  expect(paragraphs2[1]).toHaveTextContent("Toggle is true - block 2");
};
