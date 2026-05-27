import { resolveMateConfigPath } from './config-path.js';

export function buildCommand(args, options = {}) {
  const { spawnProcess } = options;

  if (!spawnProcess) {
    throw new Error('spawnProcess is required');
  }

  const configPath = resolveMateConfigPath(options);
  return spawnProcess('bunx', ['vite', 'build', '--config', configPath, ...args], { stdio: 'inherit' });
}
