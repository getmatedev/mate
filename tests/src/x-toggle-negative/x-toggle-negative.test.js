import { Default } from './x-toggle-negative.stories.js';

describe('x-toggle-negative', () => {
  test('snapshot', async () => {
    const result = await compile('./x-toggle-negative.mate');

    expect(result).toMatchSnapshot()
  });
  
  test('should render', async () => {
    const element = await render(Default());
  
    expect(element).toBeInTheDocument();
  });
})
