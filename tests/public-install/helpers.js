import path from 'node:path';

const targets = { 'darwin-arm64': 'darwin-arm64', 'linux-x64': 'linux-x64-gnu', 'win32-x64': 'win32-x64-msvc' };

export function detectTarget(platform, arch) {
  return targets[`${platform}-${arch}`] ?? null;
}

export function artifactNames(version, target) {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-beta\.(0|[1-9]\d*))?$/.test(version)) {
    throw new Error('An exact stable or beta version is required');
  }
  if (!Object.values(targets).includes(target)) throw new Error(`Unsupported target: ${target}`);
  const extension = target.startsWith('win32-') ? 'zip' : 'tar.gz';
  return ['matec', 'tree-sitter-mate'].map((name) => `${name}-v${version}-${target}.${extension}`);
}

export function parseChecksums(contents) {
  const entries = new Map();
  for (const line of contents.trim().split(/\r?\n/).filter((line) => line.trim())) {
    const match = line.trim().match(/^([a-f0-9]{64})\s+([a-zA-Z0-9][a-zA-Z0-9.-]*)$/);
    if (!match || entries.has(match[2])) throw new Error('Invalid or duplicate checksum entry');
    entries.set(match[2], match[1]);
  }
  if (!entries.size) throw new Error('Empty checksum inventory');
  return entries;
}

export function installEnvironment(base, root) {
  const env = { ...base, HOME: path.join(root, 'home'), USERPROFILE: path.join(root, 'home'),
    NPM_CONFIG_USERCONFIG: path.join(root, '.npmrc'), NPM_CONFIG_REGISTRY: 'https://registry.npmjs.org',
    NPM_CONFIG_CACHE: path.join(root, 'npm-cache'), BUN_INSTALL_CACHE_DIR: path.join(root, 'bun-cache') };
  for (const key of ['NPM_TOKEN', 'NODE_AUTH_TOKEN', 'GH_TOKEN', 'GITHUB_TOKEN', 'BUN_AUTH_TOKEN']) delete env[key];
  return env;
}
