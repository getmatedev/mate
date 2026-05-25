import { existsSync, mkdirSync, chmodSync, cpSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function detectTarget(platform = process.platform, arch = process.arch) {
  if (platform === 'darwin' && arch === 'arm64') return 'darwin-arm64';
  if (platform === 'linux' && arch === 'x64') return 'linux-x64-gnu';
  if (platform === 'win32' && arch === 'x64') return 'win32-x64-msvc';
  return null;
}

export function artifactExtension(target) {
  return target.startsWith('win32-') ? 'zip' : 'tar.gz';
}

export function nativeBinaryName(platform = process.platform) {
  return platform === 'win32' ? 'matec.exe' : 'matec';
}

export function releaseArtifactName(version, target) {
  return `matec-v${version}-${target}.${artifactExtension(target)}`;
}

export function resolveInstallSource({ installSource, hasBundledBinary }) {
  if (installSource && installSource !== 'bundled') {
    throw new Error('Only bundled install source is supported');
  }
  if (!hasBundledBinary) {
    throw new Error('Bundled compiler binary is not available for this target');
  }
  return 'bundled';
}

export async function installBinary(options) {
  const {
    packageRoot,
    sourcePackageRoot = path.dirname(fileURLToPath(import.meta.url)),
    installSource = process.env.MATE_INSTALL_SOURCE,
  } = options;

  const target = detectTarget();
  if (!target) {
    throw new Error(`Unsupported platform: ${process.platform}-${process.arch}`);
  }

  const sourceVendorDir = path.join(sourcePackageRoot, 'vendor', target);
  const sourceBinaryName = nativeBinaryName();
  const sourceBinaryPath = path.join(sourceVendorDir, sourceBinaryName);

  const hasBundledBinary = existsSync(sourceBinaryPath);

  const vendorTargetDir = path.join(packageRoot, 'vendor', target);
  const binaryName = nativeBinaryName();
  const binaryPath = path.join(vendorTargetDir, binaryName);

  if (existsSync(binaryPath)) {
    return { target, binaryPath, skipped: true };
  }

  resolveInstallSource({ installSource, hasBundledBinary });

  mkdirSync(path.dirname(vendorTargetDir), { recursive: true });

  cpSync(sourceVendorDir, vendorTargetDir, { recursive: true, force: true });

  if (!existsSync(binaryPath)) {
    throw new Error(`Binary not found after copy: ${binaryPath}`);
  }

  if (process.platform !== 'win32') {
    chmodSync(binaryPath, 0o755);
  }

  return { target, binaryPath, skipped: false };
}
