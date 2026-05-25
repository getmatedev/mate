import chokidar from 'chokidar';
import { intro, log, outro, spinner } from '@clack/prompts';
import { createServer } from 'node:net';

const args = new Set(process.argv.slice(2));
const verbose = args.has('--verbose');

const run = async (cmd: string[]) => {
  const proc = Bun.spawn(cmd, {
    cwd: process.cwd(),
    stdout: 'inherit',
    stderr: 'inherit',
    stdin: 'inherit',
  });
  return { proc, exitCode: await proc.exited };
};

const isPortAvailable = async (port: number) => {
  return await new Promise<boolean>((resolve) => {
    const server = createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => {
      server.close(() => resolve(true));
    });
    server.listen(port, '127.0.0.1');
  });
};

const findAvailablePort = async (startPort: number, maxAttempts = 20) => {
  for (let i = 0; i < maxAttempts; i += 1) {
    const port = startPort + i;
    if (await isPortAvailable(port)) return port;
  }
  throw new Error(`No available port found from ${startPort} to ${startPort + maxAttempts - 1}`);
};

const runSetupTask = async (task: 'grammar' | 'parser' | 'playground') => {
  const s = spinner();
  s.start(`Rebuilding ${task}`);
  const result = await run(['bun', 'run', 'setup', '--', '--yes', `--${task}`]);
  if (result.exitCode !== 0) {
    s.stop(`❌ Rebuild failed: ${task}`);
    return false;
  }
  s.stop(`✅ Rebuild complete: ${task}`);
  return true;
};

intro('Mate Dev');

const setupResult = await run(['bun', 'run', 'setup', '--', '--yes']);
if (setupResult.exitCode !== 0) {
  outro('❌ Dev aborted');
  process.exit(setupResult.exitCode);
}

log.info('ℹ️ Starting watchers');

const storybookPort = await findAvailablePort(6006);
if (storybookPort !== 6006) {
  log.warn(`⚠️ Port 6006 is busy, using ${storybookPort}`);
}

const storybook = Bun.spawn(
  ['bun', 'run', '--filter', 'tests', 'storybook', '--', '--port', String(storybookPort), '--ci'],
  {
    cwd: process.cwd(),
    stdout: verbose ? 'inherit' : 'pipe',
    stderr: verbose ? 'inherit' : 'pipe',
    stdin: 'inherit',
  }
);

let storybookStdout = '';
let storybookStderr = '';
if (!verbose) {
  void (async () => {
    storybookStdout = await new Response(storybook.stdout).text();
  })();
  void (async () => {
    storybookStderr = await new Response(storybook.stderr).text();
  })();
}

log.success(`✅ Playground running on http://localhost:${storybookPort}`);

let busy = false;
let pendingTask: 'grammar' | 'parser' | null = null;

const runQueued = async (task: 'grammar' | 'parser') => {
  if (busy) {
    pendingTask = task;
    return;
  }

  busy = true;
  await runSetupTask(task);
  await runSetupTask('playground');
  busy = false;

  if (pendingTask) {
    const next = pendingTask;
    pendingTask = null;
    await runQueued(next);
  }
};

chokidar.watch('./packages/tree-sitter-mate', {
  ignoreInitial: true,
  ignored: (path, stats) => stats?.isFile() && !path.endsWith('.js'),
}).on('all', async () => {
  await runQueued('grammar');
});

chokidar.watch('./packages/compiler/dev/src', {
  ignoreInitial: true,
  ignored: (path, stats) => stats?.isFile() && !path.endsWith('.rs'),
}).on('all', async () => {
  await runQueued('parser');
});

process.on('SIGINT', () => {
  storybook.kill();
  outro('✅ Dev stopped');
  process.exit(0);
});

const storybookExit = await storybook.exited;
if (storybookExit !== 0 && !verbose) {
  const errorOutput = (storybookStderr || storybookStdout).trim();
  if (errorOutput) {
    const lines = errorOutput.split('\n');
    const tail = lines.slice(-20).join('\n');
    log.error(`❌ Storybook failed:\n${tail}`);
  }
}
outro(storybookExit === 0 ? '✅ Dev session ended' : '❌ Dev session failed');
process.exit(storybookExit);
