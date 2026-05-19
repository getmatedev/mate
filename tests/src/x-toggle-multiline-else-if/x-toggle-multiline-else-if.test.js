import { Default } from './x-toggle-multiline-else-if.stories.js';

describe('x-toggle-multiline-else-if', () => {
  test('snapshot', async () => {
    const result = await compile('./x-toggle-multiline-else-if.mate');

    expect(result).toMatchSnapshot()
  });
  
  test('should render', async () => {
    const element = await render(Default());
  
    expect(element).toBeInTheDocument();
  });
})
