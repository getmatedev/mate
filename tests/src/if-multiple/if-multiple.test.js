import { Default } from './if-multiple.stories.js';

describe('if-multiple', () => {
  test('snapshot', async () => {
    const result = await compile('./if-multiple.mate');

    expect(result).toMatchSnapshot()
  });
  
  test('should render', async () => {
    const element = await render(Default());
  
    expect(element).toBeInTheDocument();
  });
})
