import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';

function fail(message: string): never {
  console.error(`[release] ${message}`);
  process.exit(1);
}

function findFileByName(rootDir: string, fileName: string): string | null {
  const entries = readdirSync(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isFile() && entry.name === fileName) {
      return fullPath;
    }
    if (entry.isDirectory()) {
      const nested = findFileByName(fullPath, fileName);
      if (nested) return nested;
    }
  }
  return null;
}

function resolvePathOrSearch(inputPath: string): string {
  if (existsSync(inputPath)) return inputPath;

  const wasmRoot = path.resolve('.release-assets/wasm');
  if (!existsSync(wasmRoot)) return inputPath;

  return findFileByName(wasmRoot, path.basename(inputPath)) ?? inputPath;
}

const [sourcePathArg, targetPath] = process.argv.slice(2);

if (!sourcePathArg || !targetPath) {
  fail('Usage: bun scripts/release/copy-release-artifact.ts <sourcePath> <targetPath>');
}

const sourcePath = resolvePathOrSearch(sourcePathArg);
if (!existsSync(sourcePath)) fail(`Source artifact not found: ${sourcePath}`);

mkdirSync(path.dirname(targetPath), { recursive: true });
cpSync(sourcePath, targetPath, { force: true });

console.log(`[release] Copied ${sourcePath} to ${targetPath}`);
