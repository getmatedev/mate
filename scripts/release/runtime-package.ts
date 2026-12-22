import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { RELEASE_TARGETS } from './release-policy';

export function copyExecutable(source: string, destination: string): void {
  const contents = readFileSync(source);
  mkdirSync(path.dirname(destination), { recursive: true });
  rmSync(destination, { force: true });
  writeFileSync(destination, contents, { mode: 0o755 });
}

export function renderCompilerIndex(source: string): string {
  return source.replace("from '../../package.json'", "from '../../../package.json'")
    .replace("from '../wasm/matec.js'", "from './matec-runtime.js'")
    .replace('./wasm/matec.wasm', './matec.wasm');
}

export function writeNativeLauncher(packageRoot: string, binaryName: 'matec' | 'tree-sitter-mate'): void {
  const output = path.join(packageRoot, 'dist/bin', `${binaryName}.js`);
  const source = `#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const targets = { 'darwin-arm64': 'darwin-arm64', 'linux-x64': 'linux-x64-gnu', 'win32-x64': 'win32-x64-msvc' };
const target = targets[process.platform + '-' + process.arch];
if (!target) {
  console.error('Unsupported platform: ' + process.platform + '-' + process.arch);
  process.exit(1);
}
const name = ${JSON.stringify(binaryName)} + (process.platform === 'win32' ? '.exe' : '');
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const executable = path.join(dist, 'artifacts/vendor', target, name);
try {
  accessSync(executable, constants.X_OK);
} catch {
  console.error('Bundled executable is missing or not executable: ' + executable);
  process.exit(1);
}
const child = spawn(executable, process.argv.slice(2), { stdio: 'inherit' });
child.on('error', (error) => {
  console.error('Cannot start ' + name + ': ' + error.message);
  process.exit(1);
});
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
`;
  mkdirSync(path.dirname(output), { recursive: true });
  rmSync(output, { force: true });
  writeFileSync(output, source, { mode: 0o755 });
}

export function copyNativeTargets(sourceRoot: string, destinationRoot: string, binaryName: string): void {
  const files = RELEASE_TARGETS.map((target) => {
    const name = binaryName + (target.startsWith('win32-') ? '.exe' : '');
    return { source: path.join(sourceRoot, target, name), destination: path.join(destinationRoot, target, name) };
  });
  for (const file of files) {
    if (!existsSync(file.source)) throw new Error(`Missing runtime artifact: ${file.source}`);
  }
  for (const file of files) copyExecutable(file.source, file.destination);
}

export function prepareCompilerRuntimePackage(
  packageRoot: string,
  runtimeJs: string,
  wasm: string,
  vendorRoot: string,
  indexSource = path.join(packageRoot, 'dev/runtime/index.js'),
): void {
  const inputs = [indexSource, runtimeJs, wasm, ...RELEASE_TARGETS.map((target) =>
    path.join(vendorRoot, target, target.startsWith('win32-') ? 'matec.exe' : 'matec'))];
  for (const input of inputs) {
    if (!existsSync(input)) throw new Error(`Missing runtime artifact: ${input}`);
  }
  const wasmRoot = path.join(packageRoot, 'dist/artifacts/wasm');
  mkdirSync(wasmRoot, { recursive: true });
  writeFileSync(path.join(wasmRoot, 'index.js'), renderCompilerIndex(readFileSync(indexSource, 'utf8')));
  cpSync(runtimeJs, path.join(wasmRoot, 'matec-runtime.js'), { force: true });
  cpSync(wasm, path.join(wasmRoot, 'matec.wasm'), { force: true });
  copyNativeTargets(vendorRoot, path.join(packageRoot, 'dist/artifacts/vendor'), 'matec');
  writeNativeLauncher(packageRoot, 'matec');
}

export function validatePackedFiles(metadata: Record<string, unknown>, files: string[]): void {
  const entrypoints: string[] = [];
  const collect = (value: unknown) => {
    if (typeof value === 'string') entrypoints.push(value);
    else if (value && typeof value === 'object') Object.values(value).forEach(collect);
  };
  for (const key of ['main', 'module', 'types', 'bin', 'exports']) collect(metadata[key]);
  const nativePackages: Record<string, { directory: string; binary: string }> = {
    '@getmate/mate': { directory: 'vendor', binary: 'matec' },
    '@getmate/compiler': { directory: 'dist/artifacts/vendor', binary: 'matec' },
    '@getmate/tree-sitter-mate': { directory: 'dist/artifacts/vendor', binary: 'tree-sitter-mate' },
  };
  const native = nativePackages[String(metadata.name)];
  if (native) {
    for (const target of RELEASE_TARGETS) {
      entrypoints.push(`${native.directory}/${target}/${native.binary}${target.startsWith('win32-') ? '.exe' : ''}`);
    }
  }
  const packed = new Set(files);
  for (const entrypoint of new Set(entrypoints)) {
    const normalized = entrypoint.replace(/^\.\//, '');
    const pattern = new RegExp('^' + normalized.split('*').map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
    const present = normalized.includes('*') ? files.some((file) => pattern.test(file)) : packed.has(normalized);
    if (!present) throw new Error(`Missing packed entrypoint ${entrypoint} in ${metadata.name ?? 'package'}`);
  }
}
