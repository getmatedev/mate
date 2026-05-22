#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import packageJson from '../package.json' with { type: 'json' };
import { Mate } from '../index.js';
import { parseCliArgs } from './cli-router.js';
import { runCommand } from './commands/run.js';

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

const parsedArgs = parseCliArgs(process.argv.slice(2));

if (parsedArgs.type === 'version') {
  console.log(packageJson.version);
  process.exit(0);
}

if (parsedArgs.type === 'js-command') {
  if (parsedArgs.command === 'run') {
    const { compile } = await Mate();
    const exitCode = await runCommand(parsedArgs.args, { compile });
    process.exit(exitCode);
  }

  console.error(`Command '${parsedArgs.command}' is not implemented yet.`);
  process.exit(1);
}

const target = detectTarget();

if (!target) {
  console.error(`Unsupported platform: ${process.platform}-${process.arch}`);
  process.exit(1);
}

const exeName = process.platform === 'win32' ? 'mate.exe' : 'mate';
const exePath = path.join(packageRoot, 'vendor', target, exeName);

try {
  accessSync(exePath, constants.X_OK);
} catch {
  console.error('Mate binary is not installed for this platform.');
  console.error('Reinstall @getmate/mate and check install logs.');
  process.exit(1);
}

const child = spawn(exePath, process.argv.slice(2), {
  stdio: 'inherit',
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 1);
});
