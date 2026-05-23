export function buildCommand(args, options = {}) {
  const { spawnProcess } = options;

  if (!spawnProcess) {
    throw new Error('spawnProcess is required');
  }

  return spawnProcess('bunx', ['vite', 'build', ...args], { stdio: 'inherit' });
}
