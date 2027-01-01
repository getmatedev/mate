import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import path from 'node:path';
import { Matec } from '@getmate/mate';

const require = createRequire(new URL('../../packages/playground/package.json', import.meta.url));
const monacoRoot = path.dirname(require.resolve('monaco-editor/package.json'));
const valid = "let internal = 0\nlet { label = 'Hello', count = 2 } = props()\n{#snippet row(value)}<span>{value}</span>{/snippet}\n<main><button onclick={internal++}>{label}: {internal}</button>{@render row(count)}</main>";
const frameFor = page => page.frameLocator('#playground > iframe');

test.beforeEach(async ({ page }) => {
  // Keep the supported CDN module layout, using the pinned installed files in CI.
  await page.route('https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/**', route => {
    const relative = new URL(route.request().url()).pathname.split('/monaco-editor@0.52.2/')[1];
    return route.fulfill({ path: path.join(monacoRoot, relative), headers: { 'access-control-allow-origin': '*' } });
  });
});

async function open(page, source = valid, view = 'manifest') {
  await page.goto(`/manifest-playground.html?${new URLSearchParams({ source, view })}`);
  const frame = frameFor(page);
  await expect(frame.getByRole('textbox', { name: 'Editor content', exact: true })).toBeVisible({ timeout: 60000 });
  return frame;
}

async function edit(page, frame, source) {
  const editor = frame.getByRole('textbox', { name: 'Editor content', exact: true });
  await editor.focus();
  const selectAll = await page.evaluate(() => /Macintosh|Mac OS X/.test(navigator.userAgent) ? 'Meta+A' : 'Control+A');
  await editor.press(selectAll);
  await page.keyboard.insertText(source);
}

test('manifest-only startup uses compiler facts without evaluating defaults and escapes source strings', async ({ page }, testInfo) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const source = "const explode = () => { throw new Error('must not execute') }\nlet { label = '<img src=x onerror=alert(1)>', computed = explode() } = props()\n<p>{label}</p>";
  const frame = await open(page, source);
  await expect(frame.locator('#manifest')).toHaveAttribute('data-state', 'ready');
  const value = JSON.parse(await frame.getByRole('textbox', { name: 'Manifest JSON' }).inputValue());
  expect(value).toEqual((await Matec()).manifest(source, 'custom-component'));
  await expect(frame.getByRole('heading', { name: 'Public props (2)' })).toBeVisible();
  await expect(frame.locator('#manifest')).toContainText('required: unknown');
  await expect(frame.locator('#manifest img')).toHaveCount(0);
  await expect(frame.locator('#sandbox')).toBeEmpty();
  expect(errors).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('manifest-desktop.png'), fullPage: true });
});

test('initial invalid source is editable, stale facts clear and valid edits recover', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const frame = await open(page, '{#snippet broken()}');
  await expect(frame.locator('#manifest')).toHaveAttribute('data-state', 'invalid');
  await expect(frame.getByRole('button', { name: 'Copy JSON' })).toBeDisabled();
  await expect(frame.locator('#manifest-json')).toHaveValue('');
  await edit(page, frame, valid);
  await expect(frame.locator('#manifest')).toHaveAttribute('data-state', 'ready');
  await expect(frame.getByRole('heading', { name: 'Local snippets (1)' })).toBeVisible();
  await edit(page, frame, 'let { count } = props()\n<button onclick={count++}>Bad</button>');
  await expect(frame.locator('#manifest')).toHaveAttribute('data-state', 'invalid');
  await expect(frame.locator('#manifest')).toContainText('read-only');
  await expect(frame.locator('#manifest-json')).toHaveValue('');
  await expect(frame.getByRole('heading', { name: 'Local snippets (1)' })).toHaveCount(0);
  await expect(frame.getByRole('button', { name: 'Copy JSON' })).toBeDisabled();
  await edit(page, frame, valid.replace('count = 2', 'count = 7'));
  await expect.poll(async () => JSON.parse(await frame.locator('#manifest-json').inputValue() || '{}').publicApi?.props[1].default.expression).toBe('7');
  expect(errors).toEqual([]);
});

test('copy uses current JSON and denied clipboard access offers selection', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const frame = await open(page);
  await expect(frame.getByRole('button', { name: 'Copy JSON' })).toBeEnabled();
  await frame.getByRole('button', { name: 'Copy JSON' }).click();
  await expect(frame.getByText('JSON copied.', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await frame.locator('#manifest-json').inputValue());
  await edit(page, frame, valid.replace('count = 2', 'count = 9'));
  await expect.poll(async () => JSON.parse(await frame.locator('#manifest-json').inputValue() || '{}').publicApi?.props[1].default.expression).toBe('9');
  await frame.getByRole('button', { name: 'Copy JSON' }).click();
  await expect(frame.getByText('JSON copied.', { exact: true })).toBeVisible();
  expect(JSON.parse(await page.evaluate(() => navigator.clipboard.readText())).publicApi.props[1].default.expression).toBe('9');
  await frame.locator('#manifest').evaluate(node => {
    Object.defineProperty(node.ownerDocument.defaultView.navigator, 'clipboard', { configurable: true, value: undefined });
  });
  await frame.getByRole('button', { name: 'Copy JSON' }).click();
  await expect(frame.getByText('Clipboard unavailable. JSON selected; copy it manually.')).toBeVisible();
  expect(await frame.locator('#manifest-json').evaluate(node => node.selectionEnd - node.selectionStart)).toBe((await frame.locator('#manifest-json').inputValue()).length);
});

test('rapid edits publish the newest manifest and existing views remain usable', async ({ page }) => {
  const frame = await open(page, valid, 'focus');
  await expect(frame.locator('#sandbox button')).toHaveText('Hello: 0');
  await frame.locator('#sandbox button').click();
  await expect(frame.locator('#sandbox button')).toHaveText('Hello: 1');
  await frame.getByRole('button', { name: 'Codegen', exact: true }).click();
  await expect(frame.getByRole('textbox', { name: 'Generated JavaScript', exact: true })).toBeVisible();
  await expect(frame.locator('#sandbox button')).toHaveText('Hello: 1');
  await frame.getByRole('button', { name: 'Debug', exact: true }).click();
  await expect(frame.locator('#grammar')).toBeVisible();
  await frame.getByRole('button', { name: 'Manifest', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(frame.getByRole('button', { name: 'Manifest', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await frame.locator('#manifest').evaluate((node, source) => {
    const model = node.ownerDocument.defaultView.monaco.editor.getModels().find(model => model.getLanguageId() === 'mate');
    for (let index = 0; index < 12; index++) model.setValue(index % 2 ? source.replace('count = 2', `count = ${index}`) : '{#snippet broken()}');
  }, valid);
  await expect.poll(async () => JSON.parse(await frame.locator('#manifest-json').inputValue() || '{}').publicApi?.props[1].default.expression).toBe('11');
  await frame.getByRole('button', { name: 'Focus', exact: true }).click();
  await expect(frame.locator('#sandbox button')).toHaveText('Hello: 0');
});

for (const width of [320, 390, 768]) {
  test(`manifest remains readable and editable at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    const frame = await open(page);
    await expect(frame.getByRole('heading', { name: 'Component manifest', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await frame.locator('html').evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await edit(page, frame, valid.replace("label = 'Hello'", "label = 'Mobile'"));
    await expect(frame.locator('#manifest')).toContainText("default: 'Mobile'");
    await expect(frame.getByRole('button', { name: 'Copy JSON' })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`manifest-${width}.png`), fullPage: true });
  });
}

test('recreating a container discards previous editors and pending source results', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await open(page);
  await page.evaluate(async () => {
    await Promise.all([
      window.remountPlayground('{#snippet obsolete()}', { view: 'manifest' }),
      window.remountPlayground("let { current = 12 } = props()\n<p>{current}</p>", { view: 'manifest' }),
    ]);
  });
  await expect(page.locator('#playground > iframe')).toHaveCount(1);
  const frame = frameFor(page);
  await expect(frame.locator('#manifest')).toHaveAttribute('data-state', 'ready');
  expect(JSON.parse(await frame.locator('#manifest-json').inputValue()).publicApi.props.map(prop => prop.name)).toEqual(['current']);
  expect(errors).toEqual([]);
});
