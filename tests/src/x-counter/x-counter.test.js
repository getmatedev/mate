import { Default } from './x-counter.stories.js';

describe('x-counter', () => {
  test('snapshot', async () => {
    const result = await compile('./x-counter.mate');

    expect(result).toMatchSnapshot()
  });
  
  test('should render', async () => {
    const element = await render(Default());
  
    expect(element).toBeInTheDocument();
  });
})
