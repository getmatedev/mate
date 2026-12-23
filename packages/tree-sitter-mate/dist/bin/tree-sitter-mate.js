#!/usr/bin/env node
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
const name = "tree-sitter-mate" + (process.platform === 'win32' ? '.exe' : '');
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
