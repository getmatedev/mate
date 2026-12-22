import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { prepareCompilerRuntimePackage } from './runtime-package';

function findFile(root: string, name: string): string | undefined {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const file = path.join(root, entry.name);
    if (entry.isFile() && entry.name === name) return file;
    if (entry.isDirectory()) {
      const nested = findFile(file, name);
      if (nested) return nested;
    }
  }
}

function resolveArtifact(input: string): string {
  if (existsSync(input)) return input;
  const root = path.resolve('.release-assets/wasm');
  return existsSync(root) ? findFile(root, path.basename(input)) ?? input : input;
}

const [runtimeJs, wasm, vendors, packageRoot = 'packages/compiler', indexSource] = process.argv.slice(2);
if (!runtimeJs || !wasm || !vendors) {
  throw new Error('Usage: bun scripts/release/prepare-compiler-runtime-package.ts <runtimeJs> <wasm> <vendorsRoot> [packageRoot] [indexSource]');
}
prepareCompilerRuntimePackage(packageRoot, resolveArtifact(runtimeJs), resolveArtifact(wasm), vendors, indexSource);
console.log('[release] Prepared compiler API, CLI, WASM, and native runtimes');
