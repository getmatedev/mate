import { Default } from './form-login.stories.js';

describe('form-login', () => {
  test('snapshot', async () => {
    const result = await compile('./form-login.mate');

    expect(result).toMatchSnapshot()
  });
  
  test('should render', async () => {
    const element = await render(Default());
  
    expect(element).toBeInTheDocument();
  });
})
