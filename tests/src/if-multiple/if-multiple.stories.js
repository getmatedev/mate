import { userEvent, within, expect } from "@storybook/test";

import "./if-multiple.mate";

export default {
  title: "If multiple",
};

export const Default = () => `<if-multiple></if-multiple>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("if-multiple");
  const counter = canvasElement.querySelector("if-multiple");
  await counter.updateComplete;
  const getRenderRoot = () => counter.shadowRoot ?? counter;
  const button = getRenderRoot().querySelector("button");

  const paragraphs = getRenderRoot().querySelectorAll("p")

  expect(paragraphs.length).toBe(3);
  expect(paragraphs[0]).toHaveTextContent("Welcome, walter!");
  expect(paragraphs[1]).toHaveTextContent("You have administrative privileges.");
  expect(paragraphs[2]).toHaveTextContent("Details are hidden.");

  await userEvent.click(button);
  await counter.updateComplete;
  
  const paragraphs2 = getRenderRoot().querySelectorAll("p")
  expect(paragraphs2.length).toBe(3);
  expect(paragraphs2[0]).toHaveTextContent("Welcome, walter!");
  expect(paragraphs2[1]).toHaveTextContent("You have administrative privileges.");
  expect(paragraphs2[2]).toHaveTextContent("Showing detailed logs...");
};
