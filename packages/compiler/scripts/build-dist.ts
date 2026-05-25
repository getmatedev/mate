import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const packageRoot = path.resolve(import.meta.dir, '..');
const distRoot = path.join(packageRoot, 'dist');
const distWasmRoot = path.join(distRoot, 'wasm');
const distVendorRoot = path.join(distRoot, 'vendor');

const runtimeIndexSource = path.join(packageRoot, 'index.js');
const runtimeInstallSource = path.join(packageRoot, 'install.js');
const devRoot = path.join(packageRoot, 'dev');
const wasmLoaderSource = path.join(devRoot, 'wasm', 'matec.js');
const wasmRuntimeSource = path.join(devRoot, 'wasm', 'mate.js');

const wasmModuleSource = path.join(devRoot, 'wasm', 'mate.wasm');

function fail(message: string): never {
  console.error(`[compiler build] ${message}`);
  process.exit(1);
}

for (const file of [runtimeIndexSource, runtimeInstallSource, wasmLoaderSource, wasmRuntimeSource, wasmModuleSource]) {
  if (!existsSync(file)) {
    fail(`Missing required runtime artifact: ${file}`);
  }
}

rmSync(distRoot, { recursive: true, force: true });
mkdirSync(distWasmRoot, { recursive: true });
mkdirSync(distVendorRoot, { recursive: true });

const runtimeIndexContent = readFileSync(runtimeIndexSource, 'utf8').replace(
  "from './package.json'",
  "from '../package.json'",
);
writeFileSync(path.join(distRoot, 'index.js'), runtimeIndexContent, 'utf8');
cpSync(runtimeInstallSource, path.join(distRoot, 'install.js'));
cpSync(wasmLoaderSource, path.join(distWasmRoot, 'matec.js'));
cpSync(wasmRuntimeSource, path.join(distWasmRoot, 'mate.js'));
cpSync(wasmModuleSource, path.join(distWasmRoot, 'mate.wasm'));
cpSync(wasmModuleSource, path.join(distWasmRoot, 'matec.wasm'));

const vendorSource = path.join(packageRoot, 'vendor');
if (existsSync(vendorSource)) {
  cpSync(vendorSource, distVendorRoot, { recursive: true, force: true });
}

console.log('[compiler build] dist runtime artifacts updated');
