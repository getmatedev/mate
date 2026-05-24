export function buildCommand(args, options = {}) {
  const { spawnProcess } = options;

  if (!spawnProcess) {
    throw new Error('spawnProcess is required');
  }

  return spawnProcess('bunx', ['vite', 'build', '--config', 'mate.config.mjs', ...args], { stdio: 'inherit' });
}
