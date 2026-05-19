import { Default } from './x-toggle.stories.js';

describe('x-toggle', () => {
  test('snapshot', async () => {
    const result = await compile('./x-toggle.mate');

    expect(result).toMatchSnapshot()
  });
  
  test('should render', async () => {
    const element = await render(Default());
  
    expect(element).toBeInTheDocument();
  });
})
