import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { readdirSync } from 'node:fs';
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

  const baseName = path.basename(inputPath);
  const wasmRoot = path.resolve('.release-assets/wasm');
  if (!existsSync(wasmRoot)) {
    return inputPath;
  }

  const found = findFileByName(wasmRoot, baseName);
  return found ?? inputPath;
}

const [target, binaryPathArg, compilerWasmPathArg, grammarWasmPathArg, outputDir] = process.argv.slice(2);

if (!target || !binaryPathArg || !compilerWasmPathArg || !grammarWasmPathArg || !outputDir) {
  fail('Usage: bun scripts/release/package-target-artifact.ts <target> <binaryPath> <compilerWasmPath> <grammarWasmPath> <outputDir>');
}

const binaryPath = resolvePathOrSearch(binaryPathArg);
const compilerWasmPath = resolvePathOrSearch(compilerWasmPathArg);
const grammarWasmPath = resolvePathOrSearch(grammarWasmPathArg);

if (!existsSync(binaryPath)) fail(`Binary not found: ${binaryPath}`);
if (!existsSync(compilerWasmPath)) fail(`Compiler wasm not found: ${compilerWasmPath}`);
if (!existsSync(grammarWasmPath)) fail(`Grammar wasm not found: ${grammarWasmPath}`);

const targetDir = path.join(outputDir, target);
rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });

const binaryName = target.startsWith('win32-') ? 'matec.exe' : 'matec';
copyExecutable(binaryPath, path.join(targetDir, binaryName));
cpSync(compilerWasmPath, path.join(targetDir, 'mate.wasm'));
cpSync(grammarWasmPath, path.join(targetDir, 'tree-sitter-mate.wasm'));

console.log(`[release] Packaged ${target} into ${targetDir}`);
