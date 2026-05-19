import { Default } from './pokemon-ditto.stories.js';

describe('pokemon-ditto', () => {
  test('snapshot', async () => {
    const result = await compile('./pokemon-ditto.mate');

    expect(result).toMatchSnapshot()
  });
})
