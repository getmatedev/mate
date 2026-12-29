export function getReleaseChannel(version) {
  if (typeof version !== 'string' || version.trim() !== version || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-beta\.(0|[1-9]\d*))?$/.test(version)) {
    throw new Error(`Unsupported release version: ${version}`);
  }
  return version.includes('-') ? 'beta' : 'latest';
}

export function assertPublicationBranch(branch) {
  if (!['main', 'beta'].includes(branch)) throw new Error('Publication requires main or beta');
}

export function getPublicationChannel(version, branch) {
  assertPublicationBranch(branch);
  const channel = getReleaseChannel(version);
  if (channel !== (branch === 'main' ? 'latest' : 'beta')) {
    throw new Error(`${branch} publication requires ${branch === 'main' ? 'a normal version' : 'a beta prerelease'}`);
  }
  return channel;
}

export function assertExpectedReleaseVersion(version, expectedVersion = '') {
  getReleaseChannel(version);
  if (expectedVersion) {
    getReleaseChannel(expectedVersion);
    if (version !== expectedVersion) throw new Error(`Release ${version} differs from expected ${expectedVersion}`);
  }
}
