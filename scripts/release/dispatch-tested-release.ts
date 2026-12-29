import { spawnSync } from 'node:child_process';
import { assertPublicationBranch, shouldRelease } from './release-policy';

const repository = process.env.GITHUB_REPOSITORY;
if (repository !== 'getmatedev/mate') throw new Error('Release dispatch is limited to getmatedev/mate');
const testedSha = process.env.TESTED_SHA ?? '';
const branch = process.env.RELEASE_BRANCH ?? '';
assertPublicationBranch(branch);
const current = spawnSync('gh', ['api', `repos/${repository}/git/ref/heads/${branch}`, '--jq', '.object.sha'], { encoding: 'utf8' });
if (current.status !== 0) throw new Error(`Cannot determine current ${branch} head for release dispatch`);
if (shouldRelease('workflow_run', branch, testedSha, current.stdout.trim())) {
  const result = spawnSync('gh', [
    'workflow', 'run', 'release.yml', '--repo', repository, '--ref', branch,
    '-f', 'dry_run=false', '-f', `tested_sha=${testedSha}`,
  ], { stdio: 'inherit' });
  if (result.error) console.error(`[release] ${result.error.message}`);
  process.exit(result.status ?? 1);
}
console.log(`[release] Skipping stale tested ${branch} head ${testedSha}; current head is ${current.stdout.trim()}`);
