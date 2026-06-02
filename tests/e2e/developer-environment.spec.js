import { test, expect } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const helloWorldMatePath = path.resolve(__dirname, '../src/hello-world/hello-world.mate');
const counterMatePath = path.resolve(__dirname, '../src/dev-counter/counter.mate');
const appMatePath = path.resolve(__dirname, '../src/dev-counter/app.mate');

test('dev environment serves Mate component and renders shadow content', async ({ page }) => {
  await page.goto('/dev-preview.html');

  const isDefined = await page.evaluate(() => customElements.whenDefined('hello-world').then(() => true));
  expect(isDefined).toBeTruthy();

  const content = await page.locator('#target-component').evaluate((element) => {
    const renderRoot = element.shadowRoot ?? element;
    return renderRoot.textContent ?? '';
  });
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
      .poll(async () => page.locator('#target-component').evaluate((element) => {
        const renderRoot = element.shadowRoot ?? element;
        return renderRoot.textContent ?? '';
      }))
      .toContain('Hello, HMR!');

    const loadCountAfterUpdate = await page.evaluate(() => sessionStorage.getItem('mate-dev-preview-load-count'));
    expect(loadCountAfterUpdate).toBe('1');
  } finally {
    await writeFile(helloWorldMatePath, originalSource, 'utf8');
    await expect
      .poll(async () => page.locator('#target-component').evaluate((element) => {
        const renderRoot = element.shadowRoot ?? element;
        return renderRoot.textContent ?? '';
      }))
      .toContain('Hello, World!');
  }
});

test('dev preview renders nested Mate components and counter increments', async ({ page }) => {
  await page.goto('/dev-counter-preview.html');

  const appDefined = await page.evaluate(() => customElements.whenDefined('m-app').then(() => true));
  const counterDefined = await page.evaluate(() => customElements.whenDefined('m-counter').then(() => true));
  expect(appDefined).toBeTruthy();
  expect(counterDefined).toBeTruthy();

  const getCounterText = async () => page.locator('#target-app').evaluate((host) => {
    const appRoot = host.shadowRoot ?? host;
    const counter = appRoot.querySelector('m-counter');
    if (!counter) return '';

    const counterRoot = counter.shadowRoot ?? counter;
    return counterRoot.textContent ?? '';
  });

  await expect.poll(getCounterText).toContain('Clicks: 0');

  await page.locator('#target-app').evaluate((host) => {
    const appRoot = host.shadowRoot ?? host;
    const counter = appRoot.querySelector('m-counter');
    const button = (counter?.shadowRoot ?? counter)?.querySelector('button');
    button?.click();
  });

  await expect.poll(getCounterText).toContain('Clicks: 1');
});

test('hmr updates nested components from counter and app changes', async ({ page }) => {
  const originalCounterSource = await readFile(counterMatePath, 'utf8');
  const originalAppSource = await readFile(appMatePath, 'utf8');

  await page.goto('/dev-counter-preview.html');
  const initialLoadCount = await page.evaluate(() => sessionStorage.getItem('mate-dev-counter-load-count'));
  expect(initialLoadCount).toBe('1');

  const getCounterText = async () => page.locator('#target-app').evaluate((host) => {
    const appRoot = host.shadowRoot ?? host;
    const counter = appRoot.querySelector('m-counter');
    if (!counter) return '';

    const counterRoot = counter.shadowRoot ?? counter;
    return counterRoot.textContent ?? '';
  });

  try {
    const updatedCounterSource = originalCounterSource
      .replace('Clicks:', 'Taps:')
      .replace('Increment', 'Add');
    await writeFile(counterMatePath, updatedCounterSource, 'utf8');

    await expect.poll(getCounterText).toContain('Taps: 0');
    await expect.poll(getCounterText).toContain('Add');

    const updatedAppSource = originalAppSource.replace('Mate Counter Demo', 'Mate Counter HMR');
    await writeFile(appMatePath, updatedAppSource, 'utf8');

    await expect
      .poll(async () => page.locator('#target-app').evaluate((host) => {
        const appRoot = host.shadowRoot ?? host;
        return appRoot.textContent ?? '';
      }))
      .toContain('Mate Counter HMR');

    const loadCountAfterUpdates = await page.evaluate(() => sessionStorage.getItem('mate-dev-counter-load-count'));
    expect(loadCountAfterUpdates).toBe('1');
  } finally {
    await writeFile(appMatePath, originalAppSource, 'utf8');

    await expect
      .poll(async () => page.locator('#target-app').evaluate((host) => {
        const appRoot = host.shadowRoot ?? host;
        return appRoot.textContent ?? '';
      }))
      .toContain('Mate Counter Demo');

    await writeFile(counterMatePath, originalCounterSource, 'utf8');
    await expect.poll(getCounterText).toContain('Clicks: 0');
  }
});
