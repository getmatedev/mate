import { readFileSync } from 'node:fs';
import path from 'node:path';

function readVersion(relPath: string): string {
  const filePath = path.resolve(relPath);
  const json = JSON.parse(readFileSync(filePath, 'utf8'));
  if (typeof json.version !== 'string') {
    throw new Error(`Missing version in ${relPath}`);
  }
  return json.version;
}

function fail(message: string): never {
  console.error(`[release] ${message}`);
  process.exit(1);
}

const mateVersion = readVersion('packages/mate/package.json');
const compilerVersion = readVersion('packages/compiler/package.json');

if (mateVersion !== compilerVersion) {
  fail(`Version mismatch: @getmate/mate=${mateVersion} @getmate/compiler=${compilerVersion}`);
}

console.log(`[release] Version contract OK: @getmate/mate=${mateVersion}, @getmate/compiler=${compilerVersion}`);
