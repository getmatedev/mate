import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    headless: true,
  },
  webServer: [
    {
      command: 'bun run dev -- --host 127.0.0.1 --port 4173',
      cwd: '.',
      port: 4173,
      env: { MATE_TEST_SHADOW: '' },
      reuseExistingServer: true,
      timeout: 120000,
    },
    {
      command: 'bun run dev -- --host 127.0.0.1 --port 4174',
      cwd: '.',
      port: 4174,
      env: { MATE_TEST_SHADOW: 'open' },
      reuseExistingServer: false,
      timeout: 120000,
    },
  ],
});
