import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export function createCacheKey(source, filename, options, compilerFiles) {
  const hash = createHash('sha256');
  hash.update(JSON.stringify([
    source, filename, options.configString, options.instrument,
    options.supportsStaticESM, options.supportsDynamicImport, options.supportsTopLevelAwait,
  ]));
  for (const file of compilerFiles) {
    const contents = readFileSync(file);
    hash.update(JSON.stringify([file, contents.length]));
    hash.update(contents);
  }
  return hash.digest('hex');
}
