import { Default } from './pokemon-toggle.stories.js';

describe('pokemon-toggle', () => {
  test('snapshot', async () => {
    const result = await compile('./pokemon-toggle.mate');

    expect(result).toMatchSnapshot()
  });
})
