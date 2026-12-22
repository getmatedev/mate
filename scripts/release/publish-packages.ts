import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { getReleaseChannel, RELEASE_PACKAGES } from './release-policy';

const version = process.argv[2] ?? '';
const channel = getReleaseChannel(version);

// Validate the entire set before the first registry mutation.
for (const target of RELEASE_PACKAGES) {
  const metadata = JSON.parse(readFileSync(`${target.path}/package.json`, 'utf8'));
  if (metadata.name !== target.name || metadata.version !== version) {
    throw new Error(`Release metadata mismatch in ${target.path}`);
  }
}

for (const target of RELEASE_PACKAGES) {
  const result = spawnSync('npm', ['publish', target.path, '--access', 'public', '--tag', channel], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Publishing ${target.name} failed: ${result.error?.message ?? result.status}`);
}
