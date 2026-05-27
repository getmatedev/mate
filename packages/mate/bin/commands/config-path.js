import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fallbackConfigPath = path.resolve(__dirname, './default-mate.config.mjs');

export function resolveMateConfigPath(options = {}) {
  const {
    currentWorkingDirectory = process.cwd(),
    fileExists = existsSync,
  } = options;

  const localConfigPath = path.resolve(currentWorkingDirectory, 'mate.config.mjs');

  if (fileExists(localConfigPath)) {
    return localConfigPath;
  }

  return fallbackConfigPath;
}
