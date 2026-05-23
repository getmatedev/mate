import { Default } from './hello-world.stories.js';

describe('hello-world', () => {
  test('snapshot', async () => {
    const result = await compile('./hello-world.mate');

    expect(result).toMatchSnapshot()
  });
  
  test('should render', async () => {
    const element = await render(Default());
    const shadowContent = (element.shadowRoot ?? element).innerHTML;
  
    expect(shadowContent).toContain("<p>Hello, World!</p>");
  });
})
