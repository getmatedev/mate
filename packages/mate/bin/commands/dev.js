export function devCommand(args, options = {}) {
  const { spawnProcess } = options;

  if (!spawnProcess) {
    throw new Error('spawnProcess is required');
  }

  return spawnProcess('bunx', ['vite', '--config', 'mate.config.mjs', ...args], { stdio: 'inherit' });
}
