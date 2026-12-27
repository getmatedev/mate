import { spawnSync } from 'node:child_process';
import { assertPublicationBranch } from './release-policy';
import { publicationEnvironment } from './publisher-environment';

const mode = process.argv[2];
if (process.argv.length !== 3 || !['publish', 'dry-run'].includes(mode)) {
  throw new Error('Usage: bun scripts/release/run-semantic-release.ts <publish|dry-run>');
}

const branch = process.env.RELEASE_BRANCH ?? '';
assertPublicationBranch(branch);
const checkedOut = spawnSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' });
if (checkedOut.status !== 0) throw new Error('Cannot determine the checked-out release source');
const env = publicationEnvironment(process.env, branch, process.env.RELEASE_SOURCE_SHA ?? '', checkedOut.stdout.trim());
console.log(`[release] ${mode} from ${branch} at tested source ${env.GITHUB_SHA}`);
const result = spawnSync('bun', ['run', mode === 'dry-run' ? 'release:dry-run' : 'release'], { env, stdio: 'inherit' });
if (result.error) console.error(`[release] ${result.error.message}`);
process.exit(result.status ?? 1);
