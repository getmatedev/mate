import { Mate } from '@getmate/mate';
import path from 'path';
import fs from 'fs';

export default function matePlugin() {
  return {
    name: 'vite:mate',
    async transform(code, id) {
      if (!id.endsWith('.mate')) return;
      const { compile } = await Mate();

      const filename = id.split('/').pop().replace('.mate', '');
      const output = compile(code, filename);

      return {
        code: output,
        map: null,
      };
    },
  };
}

function findFilesRecursive(dir, matchFn, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      findFilesRecursive(fullPath, matchFn, results);
    } else if (matchFn(fullPath)) {
      results.push(fullPath);
    }
  }

  return results;
}
