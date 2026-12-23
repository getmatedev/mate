import { appendFileSync } from 'node:fs';
import { shouldRelease as releaseAllowed } from './release-policy';

function fail(message: string): never {
  console.error(`[release] ${message}`);
  process.exit(1);
}

const [eventName, releaseHeadSha, currentBranchSha, branch = 'main'] = process.argv.slice(2);

if (!eventName || !releaseHeadSha || !currentBranchSha) {
  fail('Usage: bun scripts/release/check-release-head.ts <eventName> <releaseHeadSha> <currentBranchSha> [branch]');
}

const shouldRelease = releaseAllowed(eventName, branch, releaseHeadSha, currentBranchSha);

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `should_release=${shouldRelease}\n`);
}

if (shouldRelease) {
  console.log(`[release] Release head accepted: ${releaseHeadSha}`);
} else {
  console.log(
    `[release] Skipping head ${releaseHeadSha} on ${branch}; current branch head is ${currentBranchSha}`,
  );
}
