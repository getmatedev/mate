import { userEvent, within, expect } from "@storybook/test";

import "./pokemon-ditto.mate";

export default {
  title: "Pokemon Ditto",
};

export const Default = () => `<pokemon-ditto></pokemon-ditto>`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

Default.play = async ({ canvasElement }) => {
  await customElements.whenDefined("pokemon-ditto");
  const counter = canvasElement.querySelector("pokemon-ditto");
  await counter.updateComplete;
  const getRenderRoot = () => counter.shadowRoot ?? counter;

  await sleep(2000);
  await counter.updateComplete;

  expect(getRenderRoot().querySelector("p")).toHaveTextContent("Name: ditto");

  const img = getRenderRoot().querySelector("img");
  const src = img.getAttribute("src");
  expect(src).toBe("https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/132.svg");
};
