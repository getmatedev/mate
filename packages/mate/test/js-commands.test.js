import test from 'node:test';
import assert from 'node:assert/strict';
import { devCommand } from '../bin/commands/dev.js';
import { buildCommand } from '../bin/commands/build.js';
import { previewCommand } from '../bin/commands/preview.js';
import { createCommand } from '../bin/commands/create.js';

function createStreamCapture() {
  let value = '';
  return {
    stream: {
      write(chunk) {
        value += chunk;
      },
    },
    value() {
      return value;
    },
  };
}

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

test('preview command routes to bunx vite with --open and --port', () => {
  const calls = [];

  const result = previewCommand(['tests/src/hello-world/hello-world.mate', '--open', '--port', '4173'], {
    spawnProcess(command, args, options) {
      calls.push({ command, args, options });
      return { on() {} };
    },
  });

  assert.equal(result.exitCode, 0);
  assert.ok(result.child);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].command, 'bunx');
  assert.deepEqual(calls[0].args, ['vite', '--open', '--port', '4173']);
  assert.equal(calls[0].options.stdio, 'inherit');
  assert.equal(typeof calls[0].options.env.MATE_PREVIEW_FILE, 'string');
  assert.match(calls[0].options.env.MATE_PREVIEW_FILE, /hello-world\.mate$/);
});

test('preview command rejects invalid extension', () => {
  const stderr = createStreamCapture();
  const result = previewCommand(['tests/src/hello-world/hello-world.js'], {
    stderr: stderr.stream,
    spawnProcess() {
      throw new Error('should not spawn');
    },
  });

  assert.equal(result.exitCode, 1);
  assert.equal(result.child, null);
  assert.match(stderr.value(), /Expected \.mate/);
});

test('preview command rejects invalid ports', () => {
  const stderr = createStreamCapture();
  const result = previewCommand(['tests/src/hello-world/hello-world.mate', '--port', '99999'], {
    stderr: stderr.stream,
    spawnProcess() {
      throw new Error('should not spawn');
    },
  });

  assert.equal(result.exitCode, 1);
  assert.equal(result.child, null);
  assert.match(stderr.value(), /Invalid port/);
});

test('create command scaffolds vite app with explicit template', () => {
  const calls = [];

  const result = createCommand(['my-app'], {
    existsSync() {
      return false;
    },
    spawnProcess(command, args, options) {
      calls.push({ command, args, options });
      return { on() {} };
    },
  });

  assert.equal(result.exitCode, 0);
  assert.ok(result.child);
  assert.deepEqual(calls, [
    {
      command: 'bunx',
      args: ['create-vite', 'my-app', '--template', 'vanilla-ts'],
      options: {
        stdio: 'inherit',
        cwd: process.cwd(),
      },
    },
  ]);
});

test('create command rejects invalid app names', () => {
  const stderr = createStreamCapture();

  const result = createCommand(['bad name'], {
    stderr: stderr.stream,
    existsSync() {
      return false;
    },
    spawnProcess() {
      throw new Error('should not spawn');
    },
  });

  assert.equal(result.exitCode, 1);
  assert.equal(result.child, null);
  assert.match(stderr.value(), /Invalid app name/);
});

test('create command rejects existing target directory', () => {
  const stderr = createStreamCapture();

  const result = createCommand(['existing-app'], {
    stderr: stderr.stream,
    existsSync() {
      return true;
    },
    spawnProcess() {
      throw new Error('should not spawn');
    },
  });

  assert.equal(result.exitCode, 1);
  assert.equal(result.child, null);
  assert.match(stderr.value(), /already exists/);
});
