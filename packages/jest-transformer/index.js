import { readFileSync } from 'fs';
import { Matec } from '@getmate/mate';

export default {
  async processAsync(src, filename) {
    const name = filename.split('/').pop().replace('.mate', '');
    const { compile } = await Matec();
    const output = compile(src, name);

    return { code: output };
  },
};
