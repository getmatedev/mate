import { createServer } from 'vite';
import { spawn } from 'child_process';
import path from 'path';
import process from 'process';

const run = (cmd, args = [], options = {}) => {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: 'inherit', ...options });
    child.on('exit', (code) => {
      if (code !== 0) reject(new Error(`${cmd} exited with code ${code}`));
      else resolve();
    });
  });
};

const startVite = () => {
  return spawn('bunx', ['vite', '--port', '4173'], {
    stdio: 'inherit',
    cwd: path.resolve('.'),
    env: { ...process.env, NODE_ENV: 'development' }
  });
};

const waitForServer = async (url, maxTries = 20) => {
  const delay = (ms) => new Promise((res) => setTimeout(res, ms));
  for (let i = 0; i < maxTries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch (e) {}
    await delay(500);
  }
  throw new Error(`Timeout waiting for server at ${url}`);
};

const main = async () => {
  const server = await createServer({
    root: '.', // o el root real de tu workspace
    server: {
      port: 4173,
    },
  });
  
  await server.listen();

  try {
    await waitForServer('http://localhost:4173');
    console.log('✅ Vite is running\n');

    await run('npm', ['run', 'mate:capture:node']);
    await run('npm', ['run', 'mate:capture:browser']);
    await run('npm', ['run', 'mate:capture:compare']);

    console.log('\n✅ All capture tests completed successfully. \n');
  } catch (e) {
    console.error('\n❌ Error:', e.message);
    process.exitCode = 1;
  } finally {
    await server.close();
    process.exit(0);
  }
};

main();
