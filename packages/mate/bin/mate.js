#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { accessSync, constants } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import packageJson from '../package.json' with { type: 'json' };
import { parseCliArgs } from './cli-router.js';
import { devCommand } from './commands/dev.js';
import { buildCommand } from './commands/build.js';
import { previewCommand } from './commands/preview.js';
import { viewCommand } from './commands/view.js';
import { createCommand, setupMateProject } from './commands/create.js';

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

function waitForProcess(child) {
  return new Promise((resolve) => {
    child.on('exit', (code, signal) => {
      if (signal) {
        process.kill(process.pid, signal);
        return;
      }
      resolve(code ?? 1);
    });
  });
}

const parsedArgs = parseCliArgs(process.argv.slice(2));

if (parsedArgs.type === 'version') {
  console.log(packageJson.version);
  process.exit(0);
}

if (parsedArgs.type === 'js-command') {
  if (parsedArgs.command === 'dev') {
    const child = devCommand(parsedArgs.args, { spawnProcess: spawn });
    const exitCode = await waitForProcess(child);
    process.exit(exitCode);
  }

  if (parsedArgs.command === 'build') {
    const child = buildCommand(parsedArgs.args, { spawnProcess: spawn });
    const exitCode = await waitForProcess(child);
    process.exit(exitCode);
  }

  if (parsedArgs.command === 'preview') {
    const result = previewCommand(parsedArgs.args, {
      spawnProcess: spawn,
      stderr: process.stderr,
    });

    if (result.exitCode !== 0 || !result.child) {
      process.exit(result.exitCode);
    }

    const exitCode = await waitForProcess(result.child);
    process.exit(exitCode);
  }

  if (parsedArgs.command === 'view') {
    const result = viewCommand(parsedArgs.args, {
      spawnProcess: spawn,
      stderr: process.stderr,
    });

    if (result.exitCode !== 0 || !result.child) {
      process.exit(result.exitCode);
    }

    const exitCode = await waitForProcess(result.child);
    process.exit(exitCode);
  }

  if (parsedArgs.command === 'create') {
    const result = createCommand(parsedArgs.args, {
      stderr: process.stderr,
    });

    if (result.exitCode !== 0 || !result.targetDir) {
      process.exit(result.exitCode);
    }

    await setupMateProject(result.targetDir, result.appName);
    process.exit(0);
  }

  console.error(`Command '${parsedArgs.command}' is not implemented yet.`);
  process.exit(1);
}

const target = detectTarget();

if (!target) {
  console.error(`Unsupported platform: ${process.platform}-${process.arch}`);
  process.exit(1);
}

const exeName = process.platform === 'win32' ? 'matec.exe' : 'matec';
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

const exitCode = await waitForProcess(child);
process.exit(exitCode);
