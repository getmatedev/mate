import { test, expect } from '@playwright/test';

test('dev environment serves Mate component and renders shadow content', async ({ page }) => {
  await page.goto('/dev-preview.html');

  const isDefined = await page.evaluate(() => customElements.whenDefined('hello-world').then(() => true));
  expect(isDefined).toBeTruthy();

  const content = await page.locator('#target-component').evaluate((element) => element.shadowRoot?.textContent ?? '');
  expect(content).toContain('Hello, World!');
});
