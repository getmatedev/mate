import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { runCommand } from '../bin/commands/run.js';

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

test('run prints compiled output to stdout by default', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'mate-run-'));
  const inputPath = path.join(dir, 'hello-world.mate');
  await writeFile(inputPath, '<p>Hello</p>', 'utf8');

  const stdout = createStreamCapture();
  const stderr = createStreamCapture();

  const exitCode = await runCommand([inputPath], {
    compile: () => 'compiled-output',
    stdout: stdout.stream,
    stderr: stderr.stream,
  });

  assert.equal(exitCode, 0);
  assert.equal(stdout.value(), 'compiled-output');
  assert.equal(stderr.value(), '');
});

test('run writes output only when --out is provided', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'mate-run-'));
  const inputPath = path.join(dir, 'hello-world.mate');
  const outPath = path.join(dir, 'hello-world.js');
  await writeFile(inputPath, '<p>Hello</p>', 'utf8');

  const stdout = createStreamCapture();
  const stderr = createStreamCapture();

  const exitCode = await runCommand([inputPath, '--out', outPath], {
    compile: () => 'compiled-to-file',
    stdout: stdout.stream,
    stderr: stderr.stream,
  });

  const output = await readFile(outPath, 'utf8');

  assert.equal(exitCode, 0);
  assert.equal(output, 'compiled-to-file');
  assert.equal(stdout.value(), '');
  assert.equal(stderr.value(), '');
});

test('run returns error for invalid extension', async () => {
  const stdout = createStreamCapture();
  const stderr = createStreamCapture();

  const exitCode = await runCommand(['hello-world.txt'], {
    compile: () => 'unused',
    stdout: stdout.stream,
    stderr: stderr.stream,
  });

  assert.equal(exitCode, 1);
  assert.equal(stdout.value(), '');
  assert.match(stderr.value(), /Expected \.mate/);
});

test('run propagates compile failures as non-zero exit', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'mate-run-'));
  const inputPath = path.join(dir, 'broken.mate');
  await writeFile(inputPath, '<broken>', 'utf8');

  const stdout = createStreamCapture();
  const stderr = createStreamCapture();

  const exitCode = await runCommand([inputPath], {
    compile: () => {
      throw new Error('parser exploded');
    },
    stdout: stdout.stream,
    stderr: stderr.stream,
  });

  assert.equal(exitCode, 1);
  assert.equal(stdout.value(), '');
  assert.match(stderr.value(), /Compilation failed/);
});

test('run with --watch registers watcher and recompiles on change', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'mate-run-'));
  const inputPath = path.join(dir, 'watchable.mate');
  await writeFile(inputPath, '<p>Hello</p>', 'utf8');

  const stdout = createStreamCapture();
  const stderr = createStreamCapture();

  const handlers = {};
  let compileCalls = 0;

  const watchStub = (filePath, onChange) => {
    assert.equal(filePath, inputPath);
    handlers.change = onChange;
    return {
      on(eventName, callback) {
        handlers[eventName] = callback;
      },
    };
  };

  const runPromise = runCommand([inputPath, '--watch'], {
    compile: () => {
      compileCalls += 1;
      return `compiled-${compileCalls}`;
    },
    stdout: stdout.stream,
    stderr: stderr.stream,
    watchImpl: watchStub,
  });

  while (!handlers.change) {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  await handlers.change('change');
  handlers.close();

  const exitCode = await runPromise;

  assert.equal(exitCode, 0);
  assert.equal(compileCalls, 2);
  assert.match(stdout.value(), /compiled-1/);
  assert.match(stdout.value(), /compiled-2/);
  assert.match(stderr.value(), /Watching/);
});
