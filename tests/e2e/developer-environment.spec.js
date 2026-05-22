import { test, expect } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const helloWorldMatePath = path.resolve(__dirname, '../src/hello-world/hello-world.mate');

test('dev environment serves Mate component and renders shadow content', async ({ page }) => {
  await page.goto('/dev-preview.html');

  const isDefined = await page.evaluate(() => customElements.whenDefined('hello-world').then(() => true));
  expect(isDefined).toBeTruthy();

  const content = await page.locator('#target-component').evaluate((element) => element.shadowRoot?.textContent ?? '');
  expect(content).toContain('Hello, World!');
});

test('hmr updates component without full page reload', async ({ page }) => {
  const originalSource = await readFile(helloWorldMatePath, 'utf8');

  await page.goto('/dev-preview.html');

  const initialLoadCount = await page.evaluate(() => sessionStorage.getItem('mate-dev-preview-load-count'));
  expect(initialLoadCount).toBe('1');

  const updatedSource = originalSource.replace('Hello, World!', 'Hello, HMR!');

  try {
    await writeFile(helloWorldMatePath, updatedSource, 'utf8');

    await expect
      .poll(async () => page.locator('#target-component').evaluate((element) => element.shadowRoot?.textContent ?? ''))
      .toContain('Hello, HMR!');

    const loadCountAfterUpdate = await page.evaluate(() => sessionStorage.getItem('mate-dev-preview-load-count'));
    expect(loadCountAfterUpdate).toBe('1');
  } finally {
    await writeFile(helloWorldMatePath, originalSource, 'utf8');
    await expect
      .poll(async () => page.locator('#target-component').evaluate((element) => element.shadowRoot?.textContent ?? ''))
      .toContain('Hello, World!');
  }
});
