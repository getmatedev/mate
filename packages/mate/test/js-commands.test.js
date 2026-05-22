import test from 'node:test';
import assert from 'node:assert/strict';
import { devCommand } from '../bin/commands/dev.js';
import { buildCommand } from '../bin/commands/build.js';

test('dev command routes to bunx vite with passthrough args', () => {
  const calls = [];

  const child = devCommand(['--host', '0.0.0.0'], {
    spawnProcess(command, args, options) {
      calls.push({ command, args, options });
      return { on() {} };
    },
  });

  assert.ok(child);
  assert.deepEqual(calls, [
    {
      command: 'bunx',
      args: ['vite', '--host', '0.0.0.0'],
      options: { stdio: 'inherit' },
    },
  ]);
});

test('build command routes to bunx vite build with passthrough args', () => {
  const calls = [];

  const child = buildCommand(['--mode', 'production'], {
    spawnProcess(command, args, options) {
      calls.push({ command, args, options });
      return { on() {} };
    },
  });

  assert.ok(child);
  assert.deepEqual(calls, [
    {
      command: 'bunx',
      args: ['vite', 'build', '--mode', 'production'],
      options: { stdio: 'inherit' },
    },
  ]);
});
