import { resolveMateConfigPath } from './config-path.js';

export function devCommand(args, options = {}) {
  const { spawnProcess } = options;

  if (!spawnProcess) {
    throw new Error('spawnProcess is required');
  }

  const configPath = resolveMateConfigPath(options);
  return spawnProcess('bunx', ['vite', '--config', configPath, ...args], { stdio: 'inherit' });
}
