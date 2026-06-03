import { appendFileSync } from 'node:fs';

function fail(message: string): never {
  console.error(`[release] ${message}`);
  process.exit(1);
}

const [eventName, releaseHeadSha, currentDefaultBranchSha] = process.argv.slice(2);

if (!eventName || !releaseHeadSha || !currentDefaultBranchSha) {
  fail('Usage: bun scripts/release/check-release-head.ts <eventName> <releaseHeadSha> <currentDefaultBranchSha>');
}

const shouldRelease = eventName !== 'workflow_run' || releaseHeadSha === currentDefaultBranchSha;

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `should_release=${shouldRelease}\n`);
}

if (shouldRelease) {
  console.log(`[release] Release head accepted: ${releaseHeadSha}`);
} else {
  console.log(
    `[release] Skipping stale workflow_run head ${releaseHeadSha}; current default branch is ${currentDefaultBranchSha}`,
  );
}
