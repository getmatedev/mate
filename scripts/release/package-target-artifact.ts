import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';

function fail(message: string): never {
  console.error(`[release] ${message}`);
  process.exit(1);
}

const [target, binaryPath, compilerWasmPath, grammarWasmPath, outputDir] = process.argv.slice(2);

if (!target || !binaryPath || !compilerWasmPath || !grammarWasmPath || !outputDir) {
  fail('Usage: bun scripts/release/package-target-artifact.ts <target> <binaryPath> <compilerWasmPath> <grammarWasmPath> <outputDir>');
}

if (!existsSync(binaryPath)) fail(`Binary not found: ${binaryPath}`);
if (!existsSync(compilerWasmPath)) fail(`Compiler wasm not found: ${compilerWasmPath}`);
if (!existsSync(grammarWasmPath)) fail(`Grammar wasm not found: ${grammarWasmPath}`);

const targetDir = path.join(outputDir, target);
rmSync(targetDir, { recursive: true, force: true });
mkdirSync(targetDir, { recursive: true });

const binaryName = target.startsWith('win32-') ? 'mate.exe' : 'mate';
cpSync(binaryPath, path.join(targetDir, binaryName));
cpSync(compilerWasmPath, path.join(targetDir, 'mate.wasm'));
cpSync(grammarWasmPath, path.join(targetDir, 'tree-sitter-mate.wasm'));

console.log(`[release] Packaged ${target} into ${targetDir}`);
