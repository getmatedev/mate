// scripts/get-captures-node.js
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

import { getCaptures } from '../src/core.node.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const INPUT_PATH = path.join(__dirname, '../tests/fixtures/test.mate');
const OUTPUT_PATH = path.join(__dirname, '../tests/output/node-captures.json');

function normalize(captures) {
  return captures.map(({ name, text, start, end, line, column }) => ({
    name,
    text,
    start,
    end,
    line,
    column
  }));
}

try {
  const input = await fs.readFile(INPUT_PATH, 'utf8');
  const captures = normalize(await getCaptures(input));
  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(captures, null, 2), 'utf8');
  console.log(`✅ Captures written to ${OUTPUT_PATH} \n`);
} catch (err) {
  console.error('❌ Error generating captures:', err);
  process.exit(1);
}
