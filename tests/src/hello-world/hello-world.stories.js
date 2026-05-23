import { expect } from "@storybook/test";

import "./hello-world.mate";

export default {
  title: "Hello World",
};

export const Default = () => `<hello-world></hello-world>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("hello-world");
  const helloWorld = canvasElement.querySelector("hello-world");
  const shadowRoot = helloWorld.shadowRoot ?? helloWorld;
  const p = shadowRoot.querySelector("p");

  expect(p).toHaveTextContent("Hello, World!");
};
