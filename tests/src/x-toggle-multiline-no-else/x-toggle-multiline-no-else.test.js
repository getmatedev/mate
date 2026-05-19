import { Default } from './x-toggle-multiline-no-else.stories.js';

describe('x-toggle-multiline-no-else', () => {
  test('snapshot', async () => {
    const result = await compile('./x-toggle-multiline-no-else.mate');

    expect(result).toMatchSnapshot()
  });
  
  test('should render', async () => {
    const element = await render(Default());
  
    expect(element).toBeInTheDocument();
  });
})
