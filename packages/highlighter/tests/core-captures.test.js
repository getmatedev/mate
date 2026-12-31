import fs from 'fs/promises';
import path from 'path';
import { getCaptures as getNodeCaptures } from '../src/core.node.js';
import { getCaptures as getBrowserCaptures } from '../src/core.browser.js';


import { fileURLToPath } from 'url';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const grammarsPath = path.join(__dirname, 'grammars');

function normalize(captures) {
  return captures
    .map(({ name, text, start, end }) => ({ name, text, start, end }))
    .sort((a, b) => a.start - b.start || a.name.localeCompare(b.name));
}

test('core.node and core.browser getCaptures should match', async () => {
  const file = await fs.readFile(
    path.join(__dirname, 'fixtures/test.mate'),
    'utf8'
  );

  const nodeCaptures = normalize(await getNodeCaptures(file));
  const browserCaptures = normalize(await getBrowserCaptures(file));

  expect(browserCaptures).toEqual(nodeCaptures);
  for (const marker of ['{#snippet', '{/snippet}', '{@render']) {
    expect(nodeCaptures.some(capture => capture.name === 'keyword' && capture.text === marker)).toBe(true);
  }
  expect(nodeCaptures.some(capture => capture.name === 'function' && capture.text === 'row')).toBe(true);
  expect(nodeCaptures.some(capture => capture.name === 'variable.parameter' && capture.text === 'value')).toBe(true);
});
