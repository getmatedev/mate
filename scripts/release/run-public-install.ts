import { cpSync, existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { artifactNames, detectTarget } from '../../tests/public-install/helpers.js';

const version = process.env.MATE_VERSION ?? '0.9.0';
const target = process.env.MATE_INSTALL_TARGET ?? detectTarget(process.platform, process.arch);
artifactNames(version, target);
if (target !== detectTarget(process.platform, process.arch)) throw new Error('Runner architecture does not match the requested installation target');
const workspace = mkdtempSync(path.join(realpathSync(process.env.RUNNER_TEMP ?? tmpdir()), 'mate-public-install-harness-'));
const source = path.resolve(import.meta.dir, '../../tests/public-install');
const reportDirectory = path.resolve(process.env.MATE_REPORT_DIR ?? `.release-validation/${target}`);
const env = { ...process.env, MATE_VERSION: version, MATE_INSTALL_TARGET: target };

function run(args: string[]) {
  const result = spawnSync('bun', args, { cwd: workspace, env, stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Public installation command failed: bun ${args.join(' ')} (${result.error?.message ?? result.status})`);
}

try {
  for (const file of ['package.json', 'playwright.config.js', 'public-install.spec.js', 'helpers.js', 'processes.js', 'project-checks.js', 'graph-checks.js', 'skills-checks.js', 'repair-checks.js', 'nested-counter.mate']) {
    cpSync(path.join(source, file), path.join(workspace, file));
  }
  run(['install']);
  run(['run', 'install:browser', ...(process.platform === 'linux' ? ['--with-deps'] : [])]);
  run(['run', 'test']);
} finally {
  mkdirSync(reportDirectory, { recursive: true });
  for (const directory of ['reports', 'test-results']) {
    if (existsSync(path.join(workspace, directory))) {
      cpSync(path.join(workspace, directory), path.join(reportDirectory, directory), { recursive: true });
    }
  }
  rmSync(workspace, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  console.log(`Public installation reports: ${reportDirectory}`);
}
