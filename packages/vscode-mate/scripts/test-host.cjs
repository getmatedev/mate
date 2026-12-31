'use strict';

const path = require('node:path');

async function main() {
  const { runTests } = await import('@vscode/test-electron');
  await runTests({
    extensionDevelopmentPath: path.resolve(__dirname, '..'),
    extensionTestsPath: path.resolve(__dirname, '../test/extension-host.cjs'),
    vscodeExecutablePath: process.env.VSCODE_EXECUTABLE_PATH || undefined,
    version: process.env.VSCODE_VERSION || '1.132.0',
    reuseMachineInstall: false,
    launchArgs: [path.resolve(__dirname, '../test/fixtures'), '--disable-extensions', '--disable-gpu', '--no-sandbox', '--skip-welcome', '--skip-release-notes'],
  });
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
