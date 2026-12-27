import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { copyExecutable, writeNativeLauncher } from '../../../scripts/release/runtime-package';

const packageRoot = path.resolve(import.meta.dir, '..');
const devRoot = path.join(packageRoot, 'dev');
const distRoot = path.join(packageRoot, 'dist');
const artifactsRoot = path.join(distRoot, 'artifacts');
const artifactsWasmRoot = path.join(artifactsRoot, 'wasm');
const runtimeIndexLegacySource = path.join(distRoot, 'index.js');
const runtimeIndexTarget = path.join(artifactsWasmRoot, 'index.js');
const runtimeTypesLegacySource = path.join(distRoot, 'index.d.ts');
const runtimeTypesTarget = path.join(artifactsWasmRoot, 'index.d.ts');
const runtimeIndexTemplateSource = path.join(packageRoot, 'scripts', 'runtime-template', 'index.js');
const runtimeTypesTemplateSource = path.join(packageRoot, 'scripts', 'runtime-template', 'index.d.ts');
const wasmPath = path.join(devRoot, 'tree-sitter-mate.wasm');
const distWasmPath = path.join(artifactsWasmRoot, 'tree-sitter-mate.wasm');
const queriesPath = path.join(devRoot, 'queries');
const distQueriesPath = path.join(artifactsRoot, 'queries');
const distVendorPath = path.join(artifactsRoot, 'vendor');
const legacyDistWasmPath = path.join(distRoot, 'tree-sitter-mate.wasm');
const legacyArtifactsWasmPath = path.join(artifactsRoot, 'tree-sitter-mate.wasm');
const legacyDistQueriesPath = path.join(distRoot, 'queries');
const legacyDistVendorPath = path.join(distRoot, 'vendor');

function detectTarget(platform = process.platform, arch = process.arch): string | null {
  if (platform === 'darwin' && arch === 'arm64') return 'darwin-arm64';
  if (platform === 'linux' && arch === 'x64') return 'linux-x64-gnu';
  if (platform === 'win32' && arch === 'x64') return 'win32-x64-msvc';
  return null;
}

function bundledBinaryName(platform = process.platform): string {
  return platform === 'win32' ? 'tree-sitter-mate.exe' : 'tree-sitter-mate';
}

function buildLocalCliBinary(): string {
  const result = spawnSync('cargo', ['build', '--release', '--bin', 'tree-sitter-mate'], {
    cwd: devRoot,
    stdio: 'inherit',
  });

  if (result.status !== 0) {
    fail('Failed to build tree-sitter-mate CLI binary with cargo.');
  }

  const binaryPath = path.join(devRoot, 'target', 'release', bundledBinaryName());
  if (!existsSync(binaryPath)) {
    fail(`CLI binary not found after cargo build: ${binaryPath}`);
  }

  return binaryPath;
}

function fail(message: string): never {
  console.error(`[tree-sitter-mate build] ${message}`);
  process.exit(1);
}

function resolveExistingPath(paths: string[], label: string): string {
  const found = paths.find((candidate) => existsSync(candidate));
  if (!found) {
    fail(`${label} not found. Checked: ${paths.join(', ')}`);
  }
  return found;
}

if (!existsSync(wasmPath)) {
  fail(`Missing wasm output: ${wasmPath}. Run \`bun run --cwd dev build\` first.`);
}

mkdirSync(distRoot, { recursive: true });

const runtimeIndexSource = resolveExistingPath(
  [runtimeIndexTemplateSource, runtimeIndexLegacySource, runtimeIndexTarget],
  'Runtime entrypoint',
);
const runtimeTypesSource = resolveExistingPath(
  [runtimeTypesTemplateSource, runtimeTypesLegacySource, runtimeTypesTarget],
  'Runtime types entrypoint',
);

mkdirSync(artifactsRoot, { recursive: true });
mkdirSync(artifactsWasmRoot, { recursive: true });

const runtimeIndexContent = readFileSync(runtimeIndexSource, 'utf8').replace(
  "./artifacts/wasm/tree-sitter-mate.wasm",
  './tree-sitter-mate.wasm',
).replace(
  "./artifacts/queries/highlights.scm",
  '../queries/highlights.scm',
).replace(
  "./artifacts/queries/injections.scm",
  '../queries/injections.scm',
);
writeFileSync(runtimeIndexTarget, runtimeIndexContent, 'utf8');
if (runtimeIndexSource === runtimeIndexLegacySource) {
  rmSync(runtimeIndexSource, { force: true });
}
cpSync(runtimeTypesSource, runtimeTypesTarget, { force: true });
if (runtimeTypesSource === runtimeTypesLegacySource) {
  rmSync(runtimeTypesSource, { force: true });
}

rmSync(legacyDistWasmPath, { force: true });
rmSync(legacyArtifactsWasmPath, { force: true });
rmSync(legacyDistQueriesPath, { recursive: true, force: true });
rmSync(legacyDistVendorPath, { recursive: true, force: true });

if (!existsSync(queriesPath)) {
  fail(`Grammar queries directory not found: ${queriesPath}`);
}

cpSync(wasmPath, distWasmPath);
cpSync(queriesPath, distQueriesPath, { recursive: true, force: true });

const target = detectTarget();
if (!target) {
  fail(`Unsupported platform for bundled binary: ${process.platform}-${process.arch}`);
}

const localBinaryPath = buildLocalCliBinary();
const targetVendorDir = path.join(distVendorPath, target);
mkdirSync(targetVendorDir, { recursive: true });
copyExecutable(localBinaryPath, path.join(targetVendorDir, bundledBinaryName()));
writeNativeLauncher(packageRoot, 'tree-sitter-mate');

console.log('[tree-sitter-mate build] dist wasm, queries, and local vendor binary updated');
