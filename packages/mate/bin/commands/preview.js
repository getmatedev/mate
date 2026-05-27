import { resolveMateConfigPath } from './config-path.js';

function parsePreviewArgs(args) {
  const rest = args;
  let open = false;
  let port = null;

  for (let index = 0; index < rest.length; index += 1) {
    const token = rest[index];

    if (token === '--open') {
      open = true;
      continue;
    }

    if (token === '--port') {
      port = rest[index + 1] ?? null;
      index += 1;
    }
  }

  return { open, port };
}

function isValidPort(portValue) {
  if (!portValue) return false;
  const parsed = Number.parseInt(portValue, 10);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65535;
}

export function previewCommand(args, options = {}) {
  const {
    spawnProcess,
    stderr = process.stderr,
  } = options;

  if (!spawnProcess) {
    throw new Error('spawnProcess is required');
  }

  if (args[0] && !args[0].startsWith('-')) {
    stderr.write('`mate preview` no longer accepts a .mate file. Use `mate view <file.mate>`\n');
    return { exitCode: 1, child: null };
  }

  const { open, port } = parsePreviewArgs(args);

  if (args.includes('--port') && !isValidPort(port)) {
    stderr.write(`Invalid port '${port ?? ''}'. Expected integer between 1 and 65535\n`);
    return { exitCode: 1, child: null };
  }

  const configPath = resolveMateConfigPath(options);
  const viteArgs = ['vite', 'preview', '--config', configPath];

  if (open) {
    viteArgs.push('--open');
  }

  if (port) {
    viteArgs.push('--port', String(port));
  }

  const child = spawnProcess('bunx', viteArgs, {
    stdio: 'inherit',
    env: {
      ...process.env,
    },
  });

  return { exitCode: 0, child };
}

export { parsePreviewArgs, isValidPort };
