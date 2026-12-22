import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const execFileAsync = promisify(execFile);
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parsePackJson(stdout) {
  const start = stdout.lastIndexOf('\n[');
  if (start < 0) {
    throw new Error(`Could not parse npm pack JSON output: ${stdout}`);
  }
  return JSON.parse(stdout.slice(start + 1));
}

test('published tarball includes public mate package surface', async () => {
  const { stdout } = await execFileAsync('npm', ['pack', '--json', '--dry-run'], {
    cwd: packageRoot,
  });

  const [packResult] = parsePackJson(stdout);
  const packedFiles = new Set(packResult.files.map((entry) => entry.path));

  assert.ok(packedFiles.has('bin/mate.js'));
  assert.ok(packedFiles.has('index.js'));
  assert.ok(packedFiles.has('config.js'));
  assert.ok(packedFiles.has('scripts/install.js'));
  assert.ok(packedFiles.has('templates/default/package.json'));
  assert.ok(packedFiles.has('templates/default/LICENSE'));
  assert.ok(packedFiles.has('templates/default/README.md'));
  assert.ok(packedFiles.has('templates/default/source.json'));

  assert.equal(packedFiles.has('test/api-contract.test.js'), false);
  assert.equal(packedFiles.has('test/runtime-delegate.test.js'), false);
  assert.equal(packedFiles.has('.gitignore'), false);
});
