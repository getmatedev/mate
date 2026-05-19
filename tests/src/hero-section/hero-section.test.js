import { Default } from './hero-section.stories.js';

describe('hero-section', () => {
  test('snapshot', async () => {
    const result = await compile('./hero-section.mate');

    expect(result).toMatchSnapshot()
  });
  
  test('should render', async () => {
    const element = await render(Default());
  
    expect(element).toBeInTheDocument();
  });
})
