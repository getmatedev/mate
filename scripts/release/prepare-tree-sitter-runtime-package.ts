import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

function fail(message: string): never {
  console.error(`[release] ${message}`);
  process.exit(1);
}

function findFileByName(rootDir: string, fileName: string): string | null {
  const entries = readdirSync(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(rootDir, entry.name);
    if (entry.isFile() && entry.name === fileName) return fullPath;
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

const [grammarWasmPathArg, vendorSourceDir, packageRootArg = 'packages/tree-sitter-mate'] = process.argv.slice(2);

if (!grammarWasmPathArg || !vendorSourceDir) {
  fail('Usage: bun scripts/release/prepare-tree-sitter-runtime-package.ts <grammarWasmPath> <vendorSourceDir>');
}

const grammarWasmPath = resolvePathOrSearch(grammarWasmPathArg);
if (!existsSync(grammarWasmPath)) fail(`Grammar wasm not found: ${grammarWasmPath}`);
if (!existsSync(vendorSourceDir)) fail(`Vendor source directory not found: ${vendorSourceDir}`);

const packageRoot = packageRootArg;
const runtimeTemplateDir = path.join(packageRoot, 'scripts/runtime-template');
const queriesSourceDir = path.join(packageRoot, 'dev/queries');
const wasmTargetDir = path.join(packageRoot, 'dist/artifacts/wasm');
const queriesTargetDir = path.join(packageRoot, 'dist/artifacts/queries');
const vendorTargetDir = path.join(packageRoot, 'dist/artifacts/vendor/darwin-arm64');

if (!existsSync(path.join(runtimeTemplateDir, 'index.js'))) fail('Runtime template index.js not found');
if (!existsSync(path.join(runtimeTemplateDir, 'index.d.ts'))) fail('Runtime template index.d.ts not found');
if (!existsSync(queriesSourceDir)) fail(`Queries source directory not found: ${queriesSourceDir}`);

mkdirSync(wasmTargetDir, { recursive: true });
mkdirSync(path.dirname(queriesTargetDir), { recursive: true });
mkdirSync(path.dirname(vendorTargetDir), { recursive: true });

cpSync(path.join(runtimeTemplateDir, 'index.js'), path.join(wasmTargetDir, 'index.js'), { force: true });
cpSync(path.join(runtimeTemplateDir, 'index.d.ts'), path.join(wasmTargetDir, 'index.d.ts'), { force: true });
cpSync(grammarWasmPath, path.join(wasmTargetDir, 'tree-sitter-mate.wasm'), { force: true });

rmSync(queriesTargetDir, { recursive: true, force: true });
cpSync(queriesSourceDir, queriesTargetDir, { recursive: true, force: true });

rmSync(vendorTargetDir, { recursive: true, force: true });
cpSync(vendorSourceDir, vendorTargetDir, { recursive: true, force: true });

console.log('[release] Prepared tree-sitter runtime package artifacts');
