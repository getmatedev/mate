import { spawnSync } from 'node:child_process';
import { shouldRelease } from './release-policy';

const repository = process.env.GITHUB_REPOSITORY;
if (repository !== 'getmatedev/mate') throw new Error('Release dispatch is limited to getmatedev/mate');
const testedSha = process.env.TESTED_SHA ?? '';
const current = spawnSync('gh', ['api', `repos/${repository}/git/ref/heads/beta`, '--jq', '.object.sha'], { encoding: 'utf8' });
if (current.status !== 0) throw new Error('Cannot determine current beta head for release dispatch');
if (shouldRelease('workflow_run', 'beta', testedSha, current.stdout.trim())) {
  const result = spawnSync('gh', [
    'workflow', 'run', 'release.yml', '--repo', repository, '--ref', 'beta',
    '-f', 'dry_run=false', '-f', `tested_sha=${testedSha}`,
  ], { stdio: 'inherit' });
  if (result.error) console.error(`[release] ${result.error.message}`);
  process.exit(result.status ?? 1);
}
console.log(`[release] Skipping stale tested beta head ${testedSha}; current head is ${current.stdout.trim()}`);
