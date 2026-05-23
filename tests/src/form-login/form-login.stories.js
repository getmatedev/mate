import { expect } from "@storybook/test";

import "./form-login.mate";

export default {
  title: "Form Login",
};

export const Default = () => `<form-login></form-login>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("form-login");
  const helloWorld = canvasElement.querySelector("form-login");
  const shadowRoot = helloWorld.shadowRoot ?? helloWorld;
  const h2 = shadowRoot.querySelector("h2");
  const button = shadowRoot.querySelector("button");

  expect(h2).toHaveTextContent("Login");
  expect(button).toHaveTextContent("Login");
};
