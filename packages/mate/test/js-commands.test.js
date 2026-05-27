import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { devCommand } from '../bin/commands/dev.js';
import { buildCommand } from '../bin/commands/build.js';
import { previewCommand } from '../bin/commands/preview.js';
import { viewCommand } from '../bin/commands/view.js';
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

const helloWorldFixture = fileURLToPath(new URL('../../../tests/src/hello-world/hello-world.mate', import.meta.url));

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
      args: ['vite', '--config', calls[0].args[2], '--host', '0.0.0.0'],
      options: { stdio: 'inherit' },
    },
  ]);
  assert.match(calls[0].args[2], /mate\.config\.mjs$/);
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
      args: ['vite', 'build', '--config', calls[0].args[3], '--mode', 'production'],
      options: { stdio: 'inherit' },
    },
  ]);
  assert.match(calls[0].args[3], /mate\.config\.mjs$/);
});

test('view command routes to bunx vite with --open and --port', () => {
  const calls = [];

  const result = viewCommand([helloWorldFixture, '--open', '--port', '4173'], {
    spawnProcess(command, args, options) {
      calls.push({ command, args, options });
      return { on() {} };
    },
  });

  assert.equal(result.exitCode, 0);
  assert.ok(result.child);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].command, 'bunx');
  assert.deepEqual(calls[0].args, ['vite', calls[0].args[1], '--config', calls[0].args[3], '--open', '--port', '4173']);
  assert.match(calls[0].args[1], /mate-view-/);
  assert.match(calls[0].args[3], /mate\.config\.mjs$/);
  assert.equal(calls[0].options.stdio, 'inherit');
  assert.equal(typeof calls[0].options.env.MATE_PREVIEW_FILE, 'string');
  assert.match(calls[0].options.env.MATE_PREVIEW_FILE, /hello-world\.mate$/);
});

test('preview command without input routes to bunx vite preview', () => {
  const calls = [];

  const result = previewCommand(['--port', '4173'], {
    spawnProcess(command, args, options) {
      calls.push({ command, args, options });
      return { on() {} };
    },
  });

  assert.equal(result.exitCode, 0);
  assert.ok(result.child);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].command, 'bunx');
  assert.deepEqual(calls[0].args, ['vite', 'preview', '--config', calls[0].args[3], '--port', '4173']);
  assert.match(calls[0].args[3], /mate\.config\.mjs$/);
  assert.equal(calls[0].options.stdio, 'inherit');
  assert.equal(calls[0].options.env.MATE_PREVIEW_FILE, undefined);
});

test('dev command prefers local mate.config.mjs when available', () => {
  const calls = [];

  devCommand([], {
    currentWorkingDirectory: '/workspace/demo',
    fileExists(filePath) {
      return filePath === '/workspace/demo/mate.config.mjs';
    },
    spawnProcess(command, args, options) {
      calls.push({ command, args, options });
      return { on() {} };
    },
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].args[2], '/workspace/demo/mate.config.mjs');
});

test('view command rejects invalid extension', () => {
  const stderr = createStreamCapture();
  const result = viewCommand(['tests/src/hello-world/hello-world.js'], {
    stderr: stderr.stream,
    spawnProcess() {
      throw new Error('should not spawn');
    },
  });

  assert.equal(result.exitCode, 1);
  assert.equal(result.child, null);
  assert.match(stderr.value(), /Expected \.mate/);
});

test('view command rejects invalid ports', () => {
  const stderr = createStreamCapture();
  const result = viewCommand(['tests/src/hello-world/hello-world.mate', '--port', '99999'], {
    stderr: stderr.stream,
    spawnProcess() {
      throw new Error('should not spawn');
    },
  });

  assert.equal(result.exitCode, 1);
  assert.equal(result.child, null);
  assert.match(stderr.value(), /Invalid port/);
});

test('preview command rejects mate input and points to view', () => {
  const stderr = createStreamCapture();
  const result = previewCommand(['tests/src/hello-world/hello-world.mate'], {
    stderr: stderr.stream,
    spawnProcess() {
      throw new Error('should not spawn');
    },
  });

  assert.equal(result.exitCode, 1);
  assert.equal(result.child, null);
  assert.match(stderr.value(), /Use `mate view <file\.mate>`/);
});

test('create command validates target and returns scaffold metadata', () => {
  const result = createCommand(['my-app'], {
    existsSync() {
      return false;
    },
  });

  assert.equal(result.exitCode, 0);
  assert.equal(result.child, null);
  assert.match(result.targetDir, /my-app$/);
  assert.equal(result.appName, 'my-app');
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
