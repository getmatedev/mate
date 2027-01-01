import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';
import path from 'node:path';
import { Matec } from '@getmate/mate';

const require = createRequire(new URL('../../packages/playground/package.json', import.meta.url));
const monacoRoot = path.dirname(require.resolve('monaco-editor/package.json'));
const invalid = 'let { value } = props()\r\n<button data-label="👋" onclick={value++}>{value}</button>';
const valid = '<p>Recovered</p>';
const frameFor = page => page.frameLocator('#playground > iframe');

test.beforeEach(async ({ page }) => {
  await page.route('https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/**', route => {
    const relative = new URL(route.request().url()).pathname.split('/monaco-editor@0.52.2/')[1];
    return route.fulfill({ path: path.join(monacoRoot, relative), headers: { 'access-control-allow-origin': '*' } });
  });
});

async function open(page, source = invalid) {
  await page.goto(`/manifest-playground.html?${new URLSearchParams({ source, view: 'manifest' })}`);
  const frame = frameFor(page);
  await expect(frame.getByRole('textbox', { name: 'Editor content', exact: true })).toBeVisible({ timeout: 60000 });
  await expect(frame.locator('#manifest')).toHaveAttribute('data-state', 'invalid');
  return frame;
}

async function markers(frame) {
  return frame.locator('#mate-editor').evaluate(node => {
    const monaco = node.ownerDocument.defaultView.monaco;
    const model = monaco.editor.getModels().find(model => model.getLanguageId() === 'mate');
    return monaco.editor.getModelMarkers({ owner: 'mate-check', resource: model.uri }).map(({ code, message, severity, startLineNumber, startColumn, endLineNumber, endColumn }) =>
      ({ code, message, severity, startLineNumber, startColumn, endLineNumber, endColumn }));
  });
}

test('codes and full UTF-16 markers match the checker; keyboard navigation selects the offending span', async ({ page }) => {
  const frame = await open(page);
  const item = frame.getByRole('button', { name: /MATE_PROP_READONLY/ });
  await expect(item).toBeVisible();
  await expect(item).toContainText('Line 2, column 34');
  const diagnostic = (await Matec()).check(invalid).diagnostics[0];
  expect(await markers(frame)).toEqual([{
    code: diagnostic.code, message: diagnostic.message, severity: 8,
    startLineNumber: 2, startColumn: 34, endLineNumber: 2, endColumn: 39,
  }]);
  await item.focus();
  await page.keyboard.press('Enter');
  expect(await frame.locator('#mate-editor').evaluate(node => {
    const editor = node.ownerDocument.defaultView.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'mate');
    return { selected: editor.getModel().getValueInRange(editor.getSelection()), focused: editor.hasTextFocus() };
  })).toEqual({ selected: 'value', focused: true });
  await expect(frame.getByRole('button', { name: 'Copy JSON' })).toBeDisabled();
  for (const view of ['Focus', 'Debug', 'Codegen', 'Manifest']) {
    await frame.getByRole('button', { name: view, exact: true }).click();
    await expect(item).toBeVisible();
  }
});

test('edits clear markers and navigation immediately, then only the newest result can recover', async ({ page }) => {
  const frame = await open(page);
  await expect(frame.getByRole('button', { name: /MATE_PROP_READONLY/ })).toBeVisible();
  const immediate = await frame.locator('#mate-editor').evaluate((node, source) => {
    const monaco = node.ownerDocument.defaultView.monaco;
    const model = monaco.editor.getModels().find(model => model.getLanguageId() === 'mate');
    for (let i = 0; i < 12; i++) model.setValue(i % 2 ? source : '<main>{@render obsolete()}</main>');
    return { markers: monaco.editor.getModelMarkers({ owner: 'mate-check', resource: model.uri }).length,
      actions: node.ownerDocument.querySelectorAll('#diagnostics button').length };
  }, valid);
  expect(immediate).toEqual({ markers: 0, actions: 0 });
  await expect(frame.locator('#manifest')).toHaveAttribute('data-state', 'ready');
  await expect(frame.getByRole('region', { name: 'Source diagnostics' })).toBeHidden();
  expect(await markers(frame)).toEqual([]);
  await expect(frame.getByRole('button', { name: 'Copy JSON' })).toBeEnabled();
});

test('missing input navigates to its empty range and remounting drops old diagnostics', async ({ page }) => {
  const frame = await open(page);
  await frame.locator('#mate-editor').evaluate(node => {
    node.ownerDocument.defaultView.monaco.editor.getModels().find(model => model.getLanguageId() === 'mate').setValue('');
  });
  const item = frame.getByRole('button', { name: /MATE_SYNTAX_INVALID/ });
  await expect(item).toBeVisible();
  await item.click();
  expect(await frame.locator('#mate-editor').evaluate(node => {
    const selection = node.ownerDocument.defaultView.monaco.editor.getEditors().find(editor => editor.getModel()?.getLanguageId() === 'mate').getSelection();
    return { empty: selection.isEmpty(), line: selection.startLineNumber, column: selection.startColumn };
  })).toEqual({ empty: true, line: 1, column: 1 });
  await page.evaluate(source => window.remountPlayground(source, { view: 'manifest' }), valid);
  await expect(frameFor(page).locator('#manifest')).toHaveAttribute('data-state', 'ready');
  expect(await markers(frameFor(page))).toEqual([]);
  await expect(frameFor(page).getByRole('region', { name: 'Source diagnostics' })).toBeHidden();
});

for (const width of [320, 390, 768]) {
  test(`diagnostics remain readable and navigable at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    const frame = await open(page);
    const item = frame.getByRole('button', { name: /MATE_PROP_READONLY/ });
    await expect(item).toBeVisible();
    expect(await frame.locator('html').evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    await item.click();
    await expect(frame.getByRole('textbox', { name: 'Editor content', exact: true })).toBeFocused();
    await page.screenshot({ path: testInfo.outputPath(`diagnostics-${width}.png`), fullPage: true });
  });
}
