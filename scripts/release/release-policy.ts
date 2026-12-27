export const RELEASE_PACKAGES = [
  { name: '@getmate/compiler', path: './packages/compiler' },
  { name: '@getmate/tree-sitter-mate', path: './packages/tree-sitter-mate' },
  { name: '@getmate/highlighter', path: './packages/highlighter' },
  { name: '@getmate/mate', path: './packages/mate' },
  { name: '@getmate/playground', path: './packages/playground' },
  { name: '@getmate/vite-plugin', path: './packages/vite-mate-plugin' },
];

export const RELEASE_TARGETS = ['darwin-arm64', 'linux-x64-gnu', 'win32-x64-msvc'];

export function assertPublicationBranch(branch: string): void {
  if (branch !== 'beta') throw new Error('Public alpha publishes only from beta');
}

export function getReleaseChannel(version: string): 'latest' | 'beta' {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-beta\.(0|[1-9]\d*))?$/.test(version)) {
    throw new Error(`Unsupported release version: ${version}`);
  }
  return version.includes('-') ? 'beta' : 'latest';
}

export function getPublicationChannel(version: string, branch: string): 'beta' {
  assertPublicationBranch(branch);
  if (getReleaseChannel(version) !== 'beta') throw new Error('Public alpha publishes only beta prereleases');
  return 'beta';
}

export function shouldRelease(eventName: string, branch: string, headSha: string, currentBranchSha: string, testedSha = ''): boolean {
  if (branch !== 'beta' || !headSha || !currentBranchSha) return false;
  if (eventName === 'workflow_dispatch') return !testedSha || (headSha === testedSha && headSha === currentBranchSha);
  return eventName === 'workflow_run' && headSha === currentBranchSha;
}

export function canPromoteToMain(base: string, head: string, headRepository: string, repository: string): boolean {
  return base === 'main' && head === 'beta' && Boolean(repository) && headRepository === repository;
}

type PackageMetadata = {
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
  [key: string]: unknown;
};

export function synchronizePackage(input: PackageMetadata, version: string, packageNames: Set<string>): PackageMetadata {
  getReleaseChannel(version);
  const output = { ...input, version };
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'] as const) {
    if (!input[field]) continue;
    output[field] = { ...input[field] };
    for (const name of Object.keys(output[field])) {
      if (packageNames.has(name)) output[field][name] = version;
    }
  }
  return output;
}

type TemplateProvenance = { version: string; revision: string; repository: string };

export function createReleaseInventory(version: string, targets: string[], template: TemplateProvenance) {
  const channel = getReleaseChannel(version);
  if (targets.length !== RELEASE_TARGETS.length || !RELEASE_TARGETS.every((target) => targets.includes(target))) {
    throw new Error('Release inventory requires all three supported native targets');
  }
  if (!template?.version || !template.revision || template.repository !== 'getmatedev/templates') {
    throw new Error('Release inventory requires canonical template provenance');
  }
  const root = `https://github.com/getmatedev/mate/releases/download/v${version}`;
  const files = [...targets].sort().flatMap((target) => {
    const extension = target.startsWith('win32-') ? 'zip' : 'tar.gz';
    return [`matec-v${version}-${target}.${extension}`, `tree-sitter-mate-v${version}-${target}.${extension}`];
  });
  files.push('checksums.txt');
  return {
    schemaVersion: 1,
    version,
    channel,
    packages: RELEASE_PACKAGES.map(({ name }) => ({ name, version, url: `https://www.npmjs.com/package/${name}/v/${version}` })),
    assets: files.map((file) => ({ file, url: `${root}/${file}` })),
    template,
  };
}
