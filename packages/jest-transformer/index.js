import { readFileSync } from 'fs';
import { Mate } from '@getmate/mate';

export default {
  async processAsync(src, filename) {
    const name = filename.split('/').pop().replace('.mate', '');
    const { compile } = await Mate();
    const output = compile(src, name);

    return { code: output };
  },
};
