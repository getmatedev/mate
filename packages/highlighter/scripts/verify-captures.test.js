import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const verifier = fileURLToPath(new URL('./verify-captures.js', import.meta.url));

test('capture verifier propagates subprocess failures and closes its server', () => {
  for (const failure of ['compare', 'node', null]) {
    const directory = mkdtempSync(path.join(tmpdir(), 'mate-capture-verifier-'));
    try {
      const scripts = Object.fromEntries(['node', 'browser', 'compare'].map((step) => [
        `mate:capture:${step}`,
        `node -e "console.log('capture-step:${step}'); process.exit(${step === failure ? 3 : 0})"`,
      ]));
      writeFileSync(path.join(directory, 'package.json'), JSON.stringify({ private: true, scripts }));
      writeFileSync(path.join(directory, 'index.html'), '<!doctype html><title>Capture verifier fixture</title>');

      const result = spawnSync('node', [verifier], {
        cwd: directory,
        encoding: 'utf8',
        timeout: 20000,
      });
      assert.equal(result.error, undefined, result.error?.message);
      assert.equal(result.status, failure ? 1 : 0, `${result.stdout}\n${result.stderr}`);
      if (failure) {
        assert.match(result.stderr, /bun exited with code 3/);
        assert.doesNotMatch(result.stdout, /All capture tests completed successfully/);
      }
      if (failure === 'node') {
        assert.doesNotMatch(result.stdout, /capture-step:browser|capture-step:compare/);
      }
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }
});
