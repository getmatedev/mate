import { userEvent, within, expect } from "@storybook/test";

import "./if-multiple.mate";

export default {
  title: "If multiple",
};

export const Default = () => `<if-multiple></if-multiple>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("if-multiple");
  const counter = canvasElement.querySelector("if-multiple");
  const shadowRoot = counter.shadowRoot ?? counter;
  const button = shadowRoot.querySelector("button");

  const paragraphs = shadowRoot.querySelectorAll("p")

  expect(paragraphs.length).toBe(3);
  expect(paragraphs[0]).toHaveTextContent("Welcome, walter!");
  expect(paragraphs[1]).toHaveTextContent("You have administrative privileges.");
  expect(paragraphs[2]).toHaveTextContent("Details are hidden.");

  await userEvent.click(button);
  
  const paragraphs2 = shadowRoot.querySelectorAll("p")
  expect(paragraphs2.length).toBe(3);
  expect(paragraphs2[0]).toHaveTextContent("Welcome, walter!");
  expect(paragraphs2[1]).toHaveTextContent("You have administrative privileges.");
  expect(paragraphs2[2]).toHaveTextContent("Showing detailed logs...");
};
