import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { copyExecutable } from './runtime-package';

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

const [target, binaryPath, grammarWasmPathArg, outputDir] = process.argv.slice(2);

if (!target || !binaryPath || !grammarWasmPathArg || !outputDir) {
  fail('Usage: bun scripts/release/package-tree-sitter-artifact.ts <target> <binaryPath> <grammarWasmPath> <outputDir>');
}

const grammarWasmPath = resolvePathOrSearch(grammarWasmPathArg);

if (!existsSync(binaryPath)) fail(`Binary not found: ${binaryPath}`);
if (!existsSync(grammarWasmPath)) fail(`Grammar wasm not found: ${grammarWasmPath}`);

const targetDir = path.join(outputDir, target);
rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });

const binaryName = target.startsWith('win32-') ? 'tree-sitter-mate.exe' : 'tree-sitter-mate';
copyExecutable(binaryPath, path.join(targetDir, binaryName));
cpSync(grammarWasmPath, path.join(targetDir, 'tree-sitter-mate.wasm'));

console.log(`[release] Packaged tree-sitter ${target} into ${targetDir}`);
