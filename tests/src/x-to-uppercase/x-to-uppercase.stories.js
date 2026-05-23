import { expect } from "@storybook/test";

import "./x-to-uppercase.mate";

export default {
  title: "To uppercase",
};

export const Default = () => `<x-to-uppercase></x-to-uppercase>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("x-to-uppercase");
  const helloWorld = canvasElement.querySelector("x-to-uppercase");
  await helloWorld.updateComplete;
  const p = (helloWorld.shadowRoot ?? helloWorld).querySelector("p");

  expect(p).toHaveTextContent("HELLO, WORLD!");
};
