import { mkdtemp, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCommand } from '../bin/commands/create.js';

function waitForChild(child) {
  return new Promise((resolve, reject) => {
    child.on('error', reject);
    child.on('exit', (code, signal) => {
      if (signal) {
        reject(new Error(`Process exited with signal ${signal}`));
        return;
      }
      resolve(code ?? 1);
    });
  });
}

test('create command scaffolds a runnable vite project', async () => {
  const tmpBase = await mkdtemp(path.join(tmpdir(), 'mate-create-e2e-'));
  const appName = 'sample-mate-app';
  const appDir = path.join(tmpBase, appName);

  const result = createCommand([appName], {
    cwd: tmpBase,
    spawnProcess(command, args, options) {
      return spawn(command, args, options);
    },
  });

  assert.equal(result.exitCode, 0);
  assert.ok(result.child);

  const code = await waitForChild(result.child);
  assert.equal(code, 0);

  await access(path.join(appDir, 'package.json'), constants.R_OK);
  await access(path.join(appDir, 'index.html'), constants.R_OK);
  await access(path.join(appDir, 'src', 'main.ts'), constants.R_OK);
});
