import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { assertPublicationBranch, getPublicationChannel, shouldRelease } from './release-policy';
import { publicationEnvironment } from './publisher-environment';

const mode = process.argv[2];
if (process.argv.length !== 3 || !['publish', 'dry-run', 'plan'].includes(mode)) {
  throw new Error('Usage: bun scripts/release/run-semantic-release.ts <publish|dry-run|plan>');
}

const branch = process.env.RELEASE_BRANCH ?? '';
assertPublicationBranch(branch);
const checkedOut = spawnSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' });
if (checkedOut.status !== 0) throw new Error('Cannot determine the checked-out release source');
const env = publicationEnvironment(process.env, branch, process.env.RELEASE_SOURCE_SHA ?? '', checkedOut.stdout.trim());
if (env.EXPECTED_RELEASE_VERSION) getPublicationChannel(env.EXPECTED_RELEASE_VERSION, branch);
if (mode === 'publish') {
  if (!env.EXPECTED_RELEASE_VERSION) throw new Error('Publication requires the preflight candidate version');
  const current = spawnSync('git', ['ls-remote', 'origin', `refs/heads/${branch}`], { encoding: 'utf8' });
  if (current.status !== 0 || !shouldRelease('workflow_dispatch', branch, env.GITHUB_SHA ?? '', current.stdout.trim().split(/\s+/)[0], env.GITHUB_SHA ?? '')) {
    throw new Error('Release source is no longer the current tested branch head');
  }
}
console.log(`[release] ${mode} from ${branch} at tested source ${env.GITHUB_SHA}`);
const command = mode === 'plan' ? 'node' : 'bun';
const args = mode === 'plan'
  ? [fileURLToPath(new URL('./plan-release.mjs', import.meta.url))]
  : ['run', mode === 'dry-run' ? 'release:dry-run' : 'release'];
const result = spawnSync(command, args, { env, stdio: 'inherit' });
if (result.error) console.error(`[release] ${result.error.message}`);
process.exit(result.status ?? 1);
