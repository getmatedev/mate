import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: 'public-install.spec.js',
  timeout: 300000,
  workers: 1,
  retries: 0,
  reporter: [
    ['list'],
    ['json', { outputFile: 'reports/playwright.json' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
  ],
  use: { headless: true, trace: 'retain-on-failure' },
});
