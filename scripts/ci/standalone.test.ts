import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';

test('lightweight policy checks run from a checkout without installing dependencies', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'mate-lightweight-ci-'));
  const source = path.resolve(import.meta.dir, '../..');
  try {
    mkdirSync(path.join(root, 'scripts/ci'), { recursive: true });
    mkdirSync(path.join(root, '.github/workflows'), { recursive: true });
    mkdirSync(path.join(root, 'packages/compiler/dev/src'), { recursive: true });
    for (const name of ['validation-policy.ts', 'detect-changes.ts', 'check-validation-scope.ts', 'validation-policy.test.ts', 'detect-changes.test.ts', 'workflow-contract.test.ts']) {
      cpSync(path.join(import.meta.dir, name), path.join(root, 'scripts/ci', name));
    }
    cpSync(path.join(source, 'package.json'), path.join(root, 'package.json'));
    cpSync(path.join(source, '.github/workflows/tests.yml'), path.join(root, '.github/workflows/tests.yml'));
    cpSync(path.join(source, 'packages/compiler/dev/src/skills.json'), path.join(root, 'packages/compiler/dev/src/skills.json'));
    const result = spawnSync(process.execPath, ['run', 'test:ci-policy'], { cwd: root, encoding: 'utf8', timeout: 30000 });
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
    assert.equal(existsSync(path.join(root, 'node_modules')), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
