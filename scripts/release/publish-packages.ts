import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { assertExpectedReleaseVersion, getPublicationChannel, RELEASE_PACKAGES } from './release-policy';
import { validatePackedFiles } from './runtime-package';

const version = process.argv[2] ?? '';
const channel = getPublicationChannel(version, process.env.RELEASE_BRANCH ?? process.env.GITHUB_REF_NAME ?? '');
assertExpectedReleaseVersion(version, process.env.EXPECTED_RELEASE_VERSION ?? '');

// Validate the entire set before the first registry mutation.
for (const target of RELEASE_PACKAGES) {
  const metadata = JSON.parse(readFileSync(`${target.path}/package.json`, 'utf8'));
  if (metadata.name !== target.name || metadata.version !== version) {
    throw new Error(`Release metadata mismatch in ${target.path}`);
  }
  const packed = spawnSync('npm', ['pack', target.path, '--json', '--dry-run', '--ignore-scripts'], { encoding: 'utf8' });
  if (packed.status !== 0) throw new Error(`Cannot inspect ${target.name}: ${packed.stderr}`);
  const [report] = JSON.parse(packed.stdout);
  validatePackedFiles(metadata, report.files.map((file: { path: string }) => file.path));
}

for (const target of RELEASE_PACKAGES) {
  const result = spawnSync('npm', ['publish', target.path, '--access', 'public', '--tag', channel], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Publishing ${target.name} failed: ${result.error?.message ?? result.status}`);
}
