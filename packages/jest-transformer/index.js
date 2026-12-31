import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { Matec } from '@getmate/mate';
import { createCacheKey } from './cache-key.js';

const require = createRequire(import.meta.url);
const compilerEntry = createRequire(require.resolve('@getmate/mate')).resolve('@getmate/compiler');
const compilerDirectory = path.dirname(compilerEntry);
const compilerFiles = [
  fileURLToPath(import.meta.url),
  fileURLToPath(new URL('./cache-key.js', import.meta.url)),
  compilerEntry,
  path.join(compilerDirectory, 'matec-runtime.js'),
  path.join(compilerDirectory, 'matec.wasm'),
];

export default {
  getCacheKey(source, filename, options) {
    return createCacheKey(source, filename, options, compilerFiles);
  },
  async processAsync(src, filename) {
    const name = path.basename(filename, '.mate');
    const { compile } = await Matec();
    const output = compile(src, name);

    return { code: output };
  },
};
