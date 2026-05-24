import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';

function fail(message: string): never {
  console.error(`[release] ${message}`);
  process.exit(1);
}

const [target, binaryPath, grammarWasmPath, outputDir] = process.argv.slice(2);

if (!target || !binaryPath || !grammarWasmPath || !outputDir) {
  fail('Usage: bun scripts/release/package-tree-sitter-artifact.ts <target> <binaryPath> <grammarWasmPath> <outputDir>');
}

if (!existsSync(binaryPath)) fail(`Binary not found: ${binaryPath}`);
if (!existsSync(grammarWasmPath)) fail(`Grammar wasm not found: ${grammarWasmPath}`);

const targetDir = path.join(outputDir, target);
rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });

const binaryName = target.startsWith('win32-') ? 'tree-sitter-mate.exe' : 'tree-sitter-mate';
cpSync(binaryPath, path.join(targetDir, binaryName));
cpSync(grammarWasmPath, path.join(targetDir, 'tree-sitter-mate.wasm'));

console.log(`[release] Packaged tree-sitter ${target} into ${targetDir}`);
