import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const packageRoot = path.resolve(import.meta.dir, '..');
const distRoot = path.join(packageRoot, 'dist');
const artifactsRoot = path.join(distRoot, 'artifacts');
const distWasmRoot = path.join(artifactsRoot, 'wasm');
const distVendorRoot = path.join(artifactsRoot, 'vendor');
const distBinRoot = path.join(distRoot, 'bin');

const devRoot = path.join(packageRoot, 'dev');
const runtimeIndexSource = path.join(devRoot, 'runtime', 'index.js');
const wasmRuntimeSource = path.join(devRoot, 'wasm', 'mate.js');

const wasmModuleSource = path.join(devRoot, 'wasm', 'mate.wasm');

function detectTarget(platform = process.platform, arch = process.arch): string | null {
  if (platform === 'darwin' && arch === 'arm64') return 'darwin-arm64';
  if (platform === 'linux' && arch === 'x64') return 'linux-x64-gnu';
  if (platform === 'win32' && arch === 'x64') return 'win32-x64-msvc';
  return null;
}

function bundledBinaryName(platform = process.platform): string {
  return platform === 'win32' ? 'matec.exe' : 'matec';
}

function buildLocalCliBinary(): string {
  const result = spawnSync('cargo', ['build', '--release', '--bin', 'matec'], {
    cwd: devRoot,
    stdio: 'inherit',
  });

  if (result.status !== 0) {
    fail('Failed to build matec CLI binary with cargo.');
  }

  const binaryPath = path.join(devRoot, 'target', 'release', bundledBinaryName());
  if (!existsSync(binaryPath)) {
    fail(`CLI binary not found after cargo build: ${binaryPath}`);
  }

  return binaryPath;
}

function fail(message: string): never {
  console.error(`[compiler build] ${message}`);
  process.exit(1);
}

for (const file of [runtimeIndexSource, wasmRuntimeSource, wasmModuleSource]) {
  if (!existsSync(file)) {
    fail(`Missing required runtime artifact: ${file}`);
  }
}

rmSync(distRoot, { recursive: true, force: true });
mkdirSync(distWasmRoot, { recursive: true });
mkdirSync(distVendorRoot, { recursive: true });
mkdirSync(distBinRoot, { recursive: true });

const runtimeIndexContent = readFileSync(runtimeIndexSource, 'utf8').replace(
  "from '../../package.json'",
  "from '../../../package.json'",
).replace(
  "from '../wasm/matec.js'",
  "from './matec-runtime.js'",
).replace(
  "./wasm/matec.wasm",
  "./matec.wasm",
);
writeFileSync(path.join(distWasmRoot, 'index.js'), runtimeIndexContent, 'utf8');
cpSync(wasmRuntimeSource, path.join(distWasmRoot, 'matec-runtime.js'));
cpSync(wasmModuleSource, path.join(distWasmRoot, 'matec.wasm'));

const target = detectTarget();
if (!target) {
  fail(`Unsupported platform for bundled binary: ${process.platform}-${process.arch}`);
}

const localBinaryPath = buildLocalCliBinary();
const targetVendorDir = path.join(distVendorRoot, target);
mkdirSync(targetVendorDir, { recursive: true });
cpSync(localBinaryPath, path.join(targetVendorDir, bundledBinaryName()), { force: true });

const cliWrapperPath = path.join(distBinRoot, 'matec.js');
const cliWrapperContent = `#!/usr/bin/env node

import { spawn } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function detectTarget() {
  const platform = process.platform;
  const arch = process.arch;

  if (platform === 'darwin' && arch === 'arm64') return 'darwin-arm64';
  if (platform === 'linux' && arch === 'x64') return 'linux-x64-gnu';
  if (platform === 'win32' && arch === 'x64') return 'win32-x64-msvc';

  return null;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(__dirname, '..');

const target = detectTarget();
if (!target) {
  console.error(\`Unsupported platform: \${process.platform}-\${process.arch}\`);
  process.exit(1);
}

const exeName = process.platform === 'win32' ? 'matec.exe' : 'matec';
const exePath = path.join(packageRoot, 'artifacts', 'vendor', target, exeName);

try {
  accessSync(exePath, constants.X_OK);
} catch {
  console.error('matec bundled binary is missing for this platform.');
  console.error(\`Expected: \${exePath}\`);
  process.exit(1);
}

const child = spawn(exePath, process.argv.slice(2), { stdio: 'inherit' });
child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});
`;

writeFileSync(cliWrapperPath, cliWrapperContent, { encoding: 'utf8', mode: 0o755 });

console.log('[compiler build] dist runtime artifacts updated');
