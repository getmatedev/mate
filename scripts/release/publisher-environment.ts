import { assertPublicationBranch } from './release-policy';

type Environment = Record<string, string | undefined>;

export function publicationEnvironment(env: Environment, branch: string, sourceSha: string, checkedOutSha: string): Environment {
  assertPublicationBranch(branch);
  if (!/^[a-f0-9]{40}$/.test(sourceSha) || sourceSha !== checkedOutSha) {
    throw new Error('Release source must match the checked-out tested commit');
  }
  return { ...env, RELEASE_BRANCH: branch, GITHUB_REF: `refs/heads/${branch}`, GITHUB_REF_NAME: branch, GITHUB_SHA: sourceSha };
}

function atLeast(version: string, minimum: [number, number, number]): boolean {
  const match = version.trim().match(/^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/);
  if (!match) return false;
  const actual = match.slice(1).map(Number);
  for (let index = 0; index < minimum.length; index++) {
    if (actual[index] !== minimum[index]) return actual[index] > minimum[index];
  }
  return true;
}

export function assertOidcPublisherEnvironment(env: Environment, nodeVersion: string, npmVersion: string): void {
  if (env.GITHUB_ACTIONS !== 'true') throw new Error('Trusted Publishing requires the GitHub Actions release workflow');
  if (env.GITHUB_REPOSITORY !== 'getmatedev/mate') throw new Error('Trusted Publishing is configured for getmatedev/mate');
  assertPublicationBranch(env.RELEASE_BRANCH ?? env.GITHUB_REF_NAME ?? '');
  if (!env.ACTIONS_ID_TOKEN_REQUEST_URL?.trim() || !env.ACTIONS_ID_TOKEN_REQUEST_TOKEN?.trim()) {
    throw new Error('Missing OIDC request environment; grant id-token: write to the release job');
  }
  if (env.NPM_TOKEN?.trim() || env.NODE_AUTH_TOKEN?.trim()) {
    throw new Error('Remove legacy npm token environment variables for OIDC-only publication');
  }
  if (!atLeast(nodeVersion, [22, 14, 0])) throw new Error('Trusted Publishing requires Node.js >=22.14.0');
  if (!atLeast(npmVersion, [11, 5, 1])) throw new Error('Trusted Publishing requires npm >=11.5.1');
}
