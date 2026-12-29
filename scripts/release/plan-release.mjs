import { appendFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getReleaseChannel } from './release-version.mjs';

export function releasePlan(result) {
  if (result === false) return { shouldRelease: false, version: '' };
  const version = result?.nextRelease?.version;
  if (typeof version !== 'string' || getReleaseChannel(version) !== 'beta') {
    throw new Error('Release planning requires a valid beta prerelease candidate');
  }
  return { shouldRelease: true, version };
}

export async function planRelease(analyze, context) {
  // Read the same repository configuration as publication; do not approximate commit rules.
  const result = await analyze({ dryRun: true }, context);
  const plan = releasePlan(result);
  const source = context.env?.RELEASE_SOURCE_SHA;
  if (plan.shouldRelease && source && result.nextRelease.gitHead !== source) {
    throw new Error('Planned release source differs from the validated checkout');
  }
  return plan;
}

export function writeReleasePlan(plan, append) {
  if (typeof plan.shouldRelease !== 'boolean') throw new Error('Invalid release plan');
  const checked = plan.shouldRelease ? releasePlan({ nextRelease: { version: plan.version } }) : releasePlan(false);
  if (plan.version !== checked.version) throw new Error('Invalid release plan version');
  append(`should_release=${checked.shouldRelease}\nnext_version=${checked.version}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const output = process.env.GITHUB_OUTPUT;
  if (!output) throw new Error('GITHUB_OUTPUT is required for release planning');
  const { default: semanticRelease } = await import('semantic-release');
  const plan = await planRelease(semanticRelease, { cwd: process.cwd(), env: process.env });
  writeReleasePlan(plan, (value) => appendFileSync(output, value));
  console.log(plan.shouldRelease ? `[release] Planned candidate ${plan.version}` : '[release] No candidate; native/WASM builds are unnecessary');
}
