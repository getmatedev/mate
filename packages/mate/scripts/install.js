import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installBinary } from '@getmate/compiler/install';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(__dirname, '..');
const packageJson = JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));

export function shouldSkipInstall(options = {}) {
  const {
    env = process.env,
    root = packageRoot,
    fileExists = existsSync,
    readFile = (targetPath) => readFileSync(targetPath, 'utf8'),
  } = options;

  if (env.MATE_FORCE_INSTALL === '1') {
    return false;
  }

  if (env.MATE_SKIP_INSTALL === '1') {
    return true;
  }

  const workspaceRootPackageJsonPath = path.resolve(root, '..', '..', 'package.json');
  if (!fileExists(workspaceRootPackageJsonPath)) {
    return false;
  }

  try {
    const workspaceRoot = JSON.parse(readFile(workspaceRootPackageJsonPath));
    const workspaces = Array.isArray(workspaceRoot.workspaces) ? workspaceRoot.workspaces : [];
    return workspaces.includes('packages/*');
  } catch {
    return false;
  }
}

export async function runInstall(options = {}) {
  const {
    root = packageRoot,
    version = packageJson.version,
    releaseTag = process.env.MATE_DIST_TAG || `v${packageJson.version}`,
  } = options;

  if (shouldSkipInstall({ root })) {
    console.log('[mate install] Skipping bootstrap install in workspace context.');
    return;
  }

  await installBinary({
    packageRoot: root,
    version,
    releaseTag,
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runInstall().catch((error) => {
    console.error('[mate install] failed:', error.message);
    process.exit(1);
  });
}
