import { Default } from './x-toggle-multiline.stories.js';

describe('x-toggle-multiline', () => {
  test('snapshot', async () => {
    const result = await compile('./x-toggle-multiline.mate');

    expect(result).toMatchSnapshot()
  });
  
  test('should render', async () => {
    const element = await render(Default());
  
    expect(element).toBeInTheDocument();
  });
})
