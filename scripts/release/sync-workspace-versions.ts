import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const TARGETS = [
  'packages/mate/package.json',
  'packages/vite-mate-plugin/package.json',
  'packages/storybook-playground-addon/package.json',
  'packages/jest-transformer/package.json',
  'packages/playground/package.json',
  'packages/highlighter/package.json',
  'packages/compiler/package.json',
  'packages/compiler/npm/package.json',
  'packages/tree-sitter-mate/package.json',
  'packages/tree-sitter-mate/grammar/package.json',
  'tests/package.json',
];

function fail(message: string): never {
  console.error(`[release] ${message}`);
  process.exit(1);
}

const version = process.argv[2];
if (!version) {
  fail('Missing version argument. Usage: bun scripts/release/sync-workspace-versions.ts <version>');
}

for (const relPath of TARGETS) {
  const filePath = path.resolve(relPath);
  const json = JSON.parse(readFileSync(filePath, 'utf8'));

  if (typeof json.version !== 'string') {
    continue;
  }

  json.version = version;
  writeFileSync(filePath, `${JSON.stringify(json, null, 2)}\n`, 'utf8');
  console.log(`[release] Synced ${relPath} -> ${version}`);
}
