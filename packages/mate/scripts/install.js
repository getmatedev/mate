import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installBinary } from '@getmate/compiler/install';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(__dirname, '..');
const packageJson = JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));

function shouldSkipInstall() {
  if (process.env.MATE_SKIP_INSTALL === '1') {
    return true;
  }

  const workspaceRootPackageJsonPath = path.resolve(packageRoot, '..', '..', 'package.json');
  if (!existsSync(workspaceRootPackageJsonPath)) {
    return false;
  }

  try {
    const workspaceRoot = JSON.parse(readFileSync(workspaceRootPackageJsonPath, 'utf8'));
    const workspaces = Array.isArray(workspaceRoot.workspaces) ? workspaceRoot.workspaces : [];
    return workspaces.includes('packages/*');
  } catch {
    return false;
  }
}

async function install() {
  if (shouldSkipInstall()) {
    console.log('[mate install] Skipping bootstrap install in workspace context.');
    return;
  }

  await installBinary({
    packageRoot,
    version: packageJson.version,
    releaseTag: process.env.MATE_DIST_TAG || `v${packageJson.version}`,
  });
}

install().catch((error) => {
  console.error('[mate install] failed:', error.message);
  process.exit(1);
});
