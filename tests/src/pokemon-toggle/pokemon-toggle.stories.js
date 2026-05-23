import { userEvent, within, expect } from "@storybook/test";

import "./pokemon-toggle.mate";

export default {
  title: "Pokemon Toggle",
};

export const Default = () => `<pokemon-toggle></pokemon-toggle>`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("pokemon-toggle");
  const counter = canvasElement.querySelector("pokemon-toggle");
  await counter.updateComplete;
  const getRenderRoot = () => counter.shadowRoot ?? counter;

  await sleep(2000);
  await counter.updateComplete;

  expect(getRenderRoot().querySelector("p")).toHaveTextContent("ditto");
  const button = getRenderRoot().querySelector("button");

  button.click();
  await sleep(2000);
  await counter.updateComplete;

  expect(getRenderRoot().querySelector("p")).toHaveTextContent("clefairy");
};
