import path from 'node:path';

function parseViewArgs(args) {
  const [inputFile, ...rest] = args;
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

  return { inputFile, open, port };
}

function isValidPort(portValue) {
  if (!portValue) return false;
  const parsed = Number.parseInt(portValue, 10);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 65535;
}

export function viewCommand(args, options = {}) {
  const {
    spawnProcess,
    stderr = process.stderr,
  } = options;

  if (!spawnProcess) {
    throw new Error('spawnProcess is required');
  }

  const { inputFile, open, port } = parseViewArgs(args);

  if (!inputFile) {
    stderr.write('Missing input file. Usage: mate view <file.mate> [--open] [--port <n>]\n');
    return { exitCode: 1, child: null };
  }

  if (!inputFile.endsWith('.mate')) {
    stderr.write(`Invalid input extension for '${inputFile}'. Expected .mate\n`);
    return { exitCode: 1, child: null };
  }

  if (args.includes('--port') && !isValidPort(port)) {
    stderr.write(`Invalid port '${port ?? ''}'. Expected integer between 1 and 65535\n`);
    return { exitCode: 1, child: null };
  }

  const viteArgs = ['vite', '--config', 'mate.config.mjs'];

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
      MATE_PREVIEW_FILE: path.resolve(inputFile),
    },
  });

  return { exitCode: 0, child };
}

export { parseViewArgs, isValidPort };
