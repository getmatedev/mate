import fs from 'fs';
import path from 'path';

const load = (file) => {
  const json = fs.readFileSync(path.resolve('tests/output', file), 'utf-8');
  return JSON.parse(json);
};

const nodeCaptures = load('node-captures.json');
const browserCaptures = load('browser-captures.json');

const serialize = (arr) =>
  arr.map(({ name, text, line, column }) => `${line}:${column} ${name} "${text}"`).sort();

const a = serialize(nodeCaptures);
const b = serialize(browserCaptures);

if (a.length !== b.length) {
  console.error(`❌ Mismatch: node=${a.length} vs browser=${b.length}`);
  process.exit(1);
}

const diffs = a.filter((line, i) => line !== b[i]);

if (diffs.length > 0) {
  console.error('❌ Differences found between Node and Browser captures:\n');
  diffs.forEach((diff, i) => {
    console.log(`- Node:    ${a[i]}`);
    console.log(`- Browser: ${b[i]}`);
    console.log('');
  });
  process.exit(1);
}

console.log('✅ Captures match perfectly between Node and Browser.\n');
