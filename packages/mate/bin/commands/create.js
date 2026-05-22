import path from 'node:path';
import { existsSync as nodeExistsSync } from 'node:fs';

const APP_NAME_PATTERN = /^[a-z0-9-]+$/;

function isValidAppName(value) {
  return Boolean(value) && APP_NAME_PATTERN.test(value);
}

export function createCommand(args, options = {}) {
  const {
    spawnProcess,
    stderr = process.stderr,
    existsSync = nodeExistsSync,
    cwd = process.cwd(),
  } = options;

  if (!spawnProcess) {
    throw new Error('spawnProcess is required');
  }

  const [appName] = args;

  if (!appName) {
    stderr.write('Missing app name. Usage: mate create <app>\n');
    return { exitCode: 1, child: null };
  }

  if (!isValidAppName(appName)) {
    stderr.write(`Invalid app name '${appName}'. Use lowercase letters, numbers, and hyphens only\n`);
    return { exitCode: 1, child: null };
  }

  const targetDir = path.resolve(cwd, appName);
  if (existsSync(targetDir)) {
    stderr.write(`Target directory '${appName}' already exists\n`);
    return { exitCode: 1, child: null };
  }

  const child = spawnProcess('bunx', ['create-vite', appName, '--template', 'vanilla-ts'], {
    stdio: 'inherit',
    cwd,
  });

  return { exitCode: 0, child };
}

export { isValidAppName };
