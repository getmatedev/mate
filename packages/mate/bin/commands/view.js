import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { resolveMateConfigPath } from './config-path.js';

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

function normalizeTagName(filePath) {
  const baseName = path.basename(filePath, '.mate');
  if (baseName.includes('-')) {
    return baseName;
  }
  return `m-${baseName}`;
}

function findNodeModulesDir(startDir) {
  let currentDir = path.resolve(startDir);

  while (true) {
    const candidate = path.join(currentDir, 'node_modules');
    if (fs.existsSync(candidate)) {
      return candidate;
    }

    const parentDir = path.dirname(currentDir);
    if (parentDir === currentDir) {
      return null;
    }

    currentDir = parentDir;
  }
}

function createViewSandbox(inputFile) {
  const resolvedFile = path.resolve(inputFile);
  const sourceCode = fs.readFileSync(resolvedFile, 'utf8');
  const tagName = normalizeTagName(resolvedFile);
  const mateFileName = path.basename(resolvedFile);
  const sandboxDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mate-view-'));

  const indexHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mate View</title>
  </head>
  <body>
    <script type="module" src="/main.js"></script>
  </body>
</html>
`;

  const mainJs = `import './${mateFileName}';

const el = document.createElement('${tagName}');
document.body.innerHTML = '';
document.body.appendChild(el);
`;

  fs.writeFileSync(path.join(sandboxDir, 'index.html'), indexHtml, 'utf8');
  fs.writeFileSync(path.join(sandboxDir, 'main.js'), mainJs, 'utf8');
  fs.writeFileSync(path.join(sandboxDir, mateFileName), sourceCode, 'utf8');

  const nodeModulesDir = findNodeModulesDir(process.cwd());
  if (nodeModulesDir) {
    const sandboxNodeModules = path.join(sandboxDir, 'node_modules');
    fs.symlinkSync(nodeModulesDir, sandboxNodeModules, 'dir');
  }

  return sandboxDir;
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

  const configPath = resolveMateConfigPath(options);
  const sandboxRoot = createViewSandbox(inputFile);
  const viteArgs = ['vite', sandboxRoot, '--config', configPath];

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
