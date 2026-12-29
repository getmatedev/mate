import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { assertExpectedReleaseVersion, synchronizePackage } from './release-policy';

const TARGETS = [
  'packages/mate/package.json',
  'packages/vite-mate-plugin/package.json',
  'packages/storybook-playground-addon/package.json',
  'packages/jest-transformer/package.json',
  'packages/playground/package.json',
  'packages/highlighter/package.json',
  'packages/compiler/package.json',
  'packages/tree-sitter-mate/package.json',
  'packages/tree-sitter-mate/dev/package.json',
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
assertExpectedReleaseVersion(version, process.env.EXPECTED_RELEASE_VERSION ?? '');

const packageNames = new Set(TARGETS.map((target) => JSON.parse(readFileSync(path.resolve(target), 'utf8')).name));

for (const relPath of TARGETS) {
  const filePath = path.resolve(relPath);
  const json = JSON.parse(readFileSync(filePath, 'utf8'));

  if (typeof json.version !== 'string') {
    continue;
  }

  const updated = synchronizePackage(json, version, packageNames);
  writeFileSync(filePath, `${JSON.stringify(updated, null, 2)}\n`, 'utf8');
  console.log(`[release] Synced ${relPath} -> ${version}`);
}
