import { expect } from "@storybook/test";

import "./hero-section.mate";

export default {
  title: "Hero Section",
};

export const Default = () => `<hero-section></hero-section>`;

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("hero-section");
  const helloWorld = canvasElement.querySelector("hero-section");
  const shadowRoot = helloWorld.shadowRoot ?? helloWorld;
  const h1 = shadowRoot.querySelector("h1");
  const p = shadowRoot.querySelector("p");
  const button = shadowRoot.querySelector("button");

  expect(h1).toHaveTextContent("Welcome to Mate");
  expect(p).toHaveTextContent(
    "Your journey to building better Web Components starts here.",
  );
  expect(button).toHaveTextContent("Get Started");
};
