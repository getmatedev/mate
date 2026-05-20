import { createHash } from 'node:crypto';
import { createWriteStream, existsSync, mkdirSync, readFileSync, rmSync, chmodSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream/promises';
import https from 'node:https';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const packageRoot = path.resolve(__dirname, '..');
const packageJson = JSON.parse(readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));

function shouldSkipInstall() {
  if (process.env.MATE_SKIP_INSTALL === '1') {
    return true;
  }

  const workspaceRootPackageJsonPath = path.resolve(packageRoot, '..', '..', 'package.json');
  if (!existsSync(workspaceRootPackageJsonPath)) {
    return false;
  }

  try {
    const workspaceRoot = JSON.parse(readFileSync(workspaceRootPackageJsonPath, 'utf8'));
    const workspaces = Array.isArray(workspaceRoot.workspaces) ? workspaceRoot.workspaces : [];
    return workspaces.includes('packages/*');
  } catch {
    return false;
  }
}

function detectTarget() {
  const platform = process.platform;
  const arch = process.arch;

  if (platform === 'darwin' && arch === 'arm64') return 'darwin-arm64';
  if (platform === 'darwin' && arch === 'x64') return 'darwin-x64';
  if (platform === 'linux' && arch === 'x64') return 'linux-x64-gnu';
  if (platform === 'win32' && arch === 'x64') return 'win32-x64-msvc';

  return null;
}

function artifactExtension(target) {
  return target.startsWith('win32-') ? 'zip' : 'tar.gz';
}

function defaultBaseUrl() {
  return 'https://github.com/wzalazar/mate-lang/releases/download';
}

function requestHeaders() {
  const token = process.env.MATE_GITHUB_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) return {};

  return {
    Authorization: `Bearer ${token}`,
    'User-Agent': '@getmate/mate-installer',
  };
}

function fileSha256(filePath) {
  const data = readFileSync(filePath);
  return createHash('sha256').update(data).digest('hex');
}

function downloadFile(url, destination, headers = {}) {
  return new Promise((resolve, reject) => {
    const request = https.get(url, { headers }, (response) => {
      if ([301, 302, 307, 308].includes(response.statusCode || 0) && response.headers.location) {
        downloadFile(response.headers.location, destination, headers).then(resolve).catch(reject);
        return;
      }

      if (response.statusCode !== 200) {
        reject(new Error(`Download failed (${response.statusCode}) for ${url}`));
        return;
      }

      const fileStream = createWriteStream(destination);
      pipeline(response, fileStream).then(resolve).catch(reject);
    });

    request.on('error', reject);
  });
}

function extractTarGz(archivePath, outputDir) {
  const tarResult = spawnSync('tar', ['-xzf', archivePath, '-C', outputDir], { stdio: 'inherit' });
  if (tarResult.status !== 0) {
    throw new Error('Failed to extract tar.gz artifact');
  }
}

function extractZip(archivePath, outputDir) {
  if (process.platform === 'win32') {
    const ps = spawnSync('powershell', [
      '-NoProfile',
      '-Command',
      `Expand-Archive -Path '${archivePath}' -DestinationPath '${outputDir}' -Force`,
    ], { stdio: 'inherit' });
    if (ps.status !== 0) throw new Error('Failed to extract zip artifact');
    return;
  }

  const unzipResult = spawnSync('unzip', ['-o', archivePath, '-d', outputDir], { stdio: 'inherit' });
  if (unzipResult.status !== 0) {
    throw new Error('Failed to extract zip artifact');
  }
}

function parseChecksums(content) {
  const map = new Map();
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const [hash, filename] = trimmed.split(/\s+/);
    if (hash && filename) map.set(filename, hash);
  }
  return map;
}

async function install() {
  if (shouldSkipInstall()) {
    console.log('[mate install] Skipping bootstrap install in workspace context.');
    return;
  }

  const target = detectTarget();
  if (!target) {
    throw new Error(`Unsupported platform: ${process.platform}-${process.arch}`);
  }

  const version = packageJson.version;
  const ext = artifactExtension(target);
  const artifactName = `mate-v${version}-${target}.${ext}`;
  const baseUrl = process.env.MATE_DIST_BASE_URL || defaultBaseUrl();
  const releaseTag = process.env.MATE_DIST_TAG || `v${version}`;
  const headers = requestHeaders();

  const vendorTargetDir = path.join(packageRoot, 'vendor', target);
  const binaryName = process.platform === 'win32' ? 'mate.exe' : 'mate';
  const binaryPath = path.join(vendorTargetDir, binaryName);

  if (existsSync(binaryPath)) {
    return;
  }

  mkdirSync(vendorTargetDir, { recursive: true });

  const tempRoot = path.join(tmpdir(), `mate-install-${Date.now()}`);
  mkdirSync(tempRoot, { recursive: true });
  const archivePath = path.join(tempRoot, artifactName);
  const checksumsPath = path.join(tempRoot, 'checksums.txt');
  const extractDir = path.join(tempRoot, 'extract');
  mkdirSync(extractDir, { recursive: true });

  try {
    const artifactUrl = `${baseUrl}/${releaseTag}/${artifactName}`;
    const checksumsUrl = `${baseUrl}/${releaseTag}/checksums.txt`;

    console.log(`Downloading ${artifactName}...`);
    await downloadFile(artifactUrl, archivePath, headers);
    await downloadFile(checksumsUrl, checksumsPath, headers);

    const checksumMap = parseChecksums(readFileSync(checksumsPath, 'utf8'));
    const expected = checksumMap.get(artifactName);
    if (!expected) {
      throw new Error(`Missing checksum entry for ${artifactName}`);
    }

    const actual = fileSha256(archivePath);
    if (actual !== expected) {
      throw new Error(`Checksum mismatch for ${artifactName}`);
    }

    if (ext === 'tar.gz') {
      extractTarGz(archivePath, extractDir);
    } else {
      extractZip(archivePath, extractDir);
    }

    const extractedRoot = path.join(extractDir, target);
    const fallbackRoot = extractDir;
    const sourceRoot = existsSync(extractedRoot) ? extractedRoot : fallbackRoot;

    rmSync(vendorTargetDir, { recursive: true, force: true });
    mkdirSync(path.dirname(vendorTargetDir), { recursive: true });
    cpSync(sourceRoot, vendorTargetDir, { recursive: true });

    if (!existsSync(binaryPath)) {
      throw new Error(`Binary not found after extraction: ${binaryPath}`);
    }

    if (process.platform !== 'win32') {
      chmodSync(binaryPath, 0o755);
    }
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}

install().catch((error) => {
  console.error('[mate install] failed:', error.message);
  process.exit(1);
});
