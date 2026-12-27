import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import net from 'node:net';

export function run(command, args, cwd, env = process.env) {
  console.log(`> ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { cwd, env, encoding: 'utf8', timeout: 120000 });
  if (result.stdout) console.log(result.stdout.trim());
  if (result.stderr) console.log(result.stderr.trim());
  assert.equal(result.status, 0, result.error?.message ?? `${result.stdout}\n${result.stderr}`);
  return result.stdout.trim();
}

async function availablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close((error) => error ? reject(error) : resolve(port));
    });
  });
}

export async function stopServer(server) {
  const child = server?.child;
  if (!child?.pid || child.exitCode !== null || child.signalCode !== null) return;
  const closed = new Promise((resolve) => child.once('close', resolve));
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    try { process.kill(-child.pid, 'SIGTERM'); } catch (error) { if (error.code !== 'ESRCH') throw error; }
  }
  let timer;
  try {
    await Promise.race([closed, new Promise((resolve) => {
      timer = setTimeout(() => {
        if (process.platform !== 'win32') {
          try { process.kill(-child.pid, 'SIGKILL'); } catch (error) { if (error.code !== 'ESRCH') console.error(error); }
        }
        resolve();
      }, 5000);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

export async function startServer(script, cwd, env) {
  const port = await availablePort();
  const url = `http://localhost:${port}`;
  const child = spawn('bun', ['run', script, '--port', String(port), '--strictPort'], {
    cwd, env, detached: process.platform !== 'win32', stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  let failure;
  child.stdout.on('data', (data) => { output += data; });
  child.stderr.on('data', (data) => { output += data; });
  child.once('error', (error) => { failure = error; });
  const server = { child, url, logs: () => output };
  try {
    for (let attempt = 0; attempt < 120; attempt++) {
      if (failure || child.exitCode !== null) throw new Error(failure?.message ?? output);
      try {
        if ((await fetch(url)).ok) return server;
      } catch { /* Wait for the newly started server. */ }
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error(`Server did not start at ${url}\n${output}`);
  } catch (error) {
    await stopServer(server);
    throw error;
  }
}
