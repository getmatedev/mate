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
  const shadowRoot = counter.shadowRoot ?? counter;

  await sleep(2000);

  expect(shadowRoot.querySelector("p")).toHaveTextContent("Name: ditto");

  const img = shadowRoot.querySelector("img");
  const src = img.getAttribute("src");
  expect(src).toBe("https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/dream-world/132.svg");
};
