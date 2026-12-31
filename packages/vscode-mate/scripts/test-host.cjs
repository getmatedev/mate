'use strict';

const path = require('node:path');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');

async function main() {
  const { runTests } = await import('@vscode/test-electron');
  const profile = mkdtempSync(path.join(tmpdir(), 'mate-vscode-test-'));
  try {
    await runTests({
      extensionDevelopmentPath: path.resolve(__dirname, '..'),
      extensionTestsPath: path.resolve(__dirname, '../test/extension-host.cjs'),
      vscodeExecutablePath: process.env.VSCODE_EXECUTABLE_PATH || undefined,
      version: process.env.VSCODE_VERSION || '1.132.0',
      reuseMachineInstall: false,
      launchArgs: [path.resolve(__dirname, '../test/fixtures'),
        `--user-data-dir=${path.join(profile, 'user-data')}`,
        `--extensions-dir=${path.join(profile, 'extensions')}`,
        '--disable-extensions', '--disable-gpu', '--no-sandbox', '--skip-welcome', '--skip-release-notes'],
    });
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
