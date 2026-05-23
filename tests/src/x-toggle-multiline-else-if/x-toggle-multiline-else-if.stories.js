import { userEvent, within, expect } from "@storybook/test";

import "./x-toggle-multiline-else-if.mate";

export default {
  title: "Toggle multiline else if",
};

export const Default = () => `<x-toggle-multiline-else-if></x-toggle-multiline-else-if>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-toggle-multiline-else-if");
  const counter = canvasElement.querySelector("x-toggle-multiline-else-if");
  await counter.updateComplete;
  const getRenderRoot = () => counter.shadowRoot ?? counter;
  const button = getRenderRoot().querySelector("button");

  const paragraphs = getRenderRoot().querySelectorAll("p")

  expect(paragraphs.length).toBe(1);
  expect(paragraphs[0]).toHaveTextContent("Else-if condition is true");

  await userEvent.click(button);
  await counter.updateComplete;

  const paragraphs2 = getRenderRoot().querySelectorAll("p")
  
  expect(paragraphs2.length).toBe(2);
  expect(paragraphs2[0]).toHaveTextContent("Toggle is true - block 1");
  expect(paragraphs2[1]).toHaveTextContent("Toggle is true - block 2");
};
