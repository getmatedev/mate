import { constants } from 'node:fs';
import path from 'node:path';

export function detectTarget({ platform = process.platform, arch = process.arch } = {}) {
  if (platform === 'darwin' && arch === 'arm64') return 'darwin-arm64';
  if (platform === 'linux' && arch === 'x64') return 'linux-x64-gnu';
  if (platform === 'win32' && arch === 'x64') return 'win32-x64-msvc';
  return null;
}

export function resolveMatecBinaryPath({
  packageRoot,
  platform = process.platform,
  arch = process.arch,
} = {}) {
  const target = detectTarget({ platform, arch });

  if (!target) {
    return null;
  }

  const exeName = platform === 'win32' ? 'matec.exe' : 'matec';
  return path.join(packageRoot, 'vendor', target, exeName);
}

export function hasExecutableAccess(exePath, accessSyncImpl) {
  try {
    accessSyncImpl(exePath, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}
