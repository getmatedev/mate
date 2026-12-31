import { test, expect } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

for (const [mode, url] of [
  ['none', '/snippet-preview.html'],
  ['open', 'http://127.0.0.1:4174/snippet-preview.html'],
]) {
  test(`snippets retain owner, arguments, focus and native children with ${mode} roots`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    const parent = page.locator('x-snippet-parent');
    const leaf = page.locator('x-snippet-leaf');
    const value = leaf.getByTestId('capture');
    await expect(value).toHaveText('Owner:1');
    const input = leaf.getByTestId('row-input');
    await input.fill('Retained input');
    await input.focus();
    await input.evaluate(element => {
      element.setSelectionRange(1, 4);
      window.__snippetInput = element;
    });
    await leaf.evaluate(element => { window.__snippetReference = element.row; });
    await parent.evaluate(async element => { element.prefix = 'Changed'; await element.updateComplete; });
    await expect(value).toHaveText('Changed:1');
    expect(await leaf.evaluate(element => element.row === window.__snippetReference)).toBe(true);
    expect(await input.evaluate(element => element === window.__snippetInput)).toBe(true);
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('Retained input');
    expect(await input.evaluate(element => [element.selectionStart, element.selectionEnd])).toEqual([1, 4]);
    await leaf.getByTestId('argument').click();
    await expect(value).toHaveText('Changed:2');
    await expect(input).toHaveValue('Retained input');
    for (const [index, name] of ['bare', 'arrow', 'mutation'].entries()) {
      await leaf.getByTestId(name).click();
      await expect(parent.getByTestId('clicks')).toHaveText(String(index + 1));
    }
    expect(await parent.evaluate(element => element.lastThis === element)).toBe(true);
    expect(await leaf.evaluate(element => element.clicks)).toBe(100);
    const card = parent.getByTestId('card');
    await expect(card.getByTestId('implicit')).toHaveText('Changed');
    expect(await card.evaluate(element => ({
      native: element.children instanceof HTMLCollection,
      accessor: !!Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'children'),
      open: element.shadowRoot !== null,
    }))).toEqual({ native: true, accessor: false, open: mode === 'open' });
    expect(await parent.getByTestId('closed').evaluate(element => element.shadowRoot)).toBeNull();
    await parent.getByTestId('closed').click();
    await expect(parent.getByTestId('clicks')).toHaveText('4');
    expect(errors).toEqual([]);
  });

  test(`snippet replacement and reconnection work with ${mode} roots`, async ({ page }) => {
    await page.goto(url);
    const parent = page.locator('x-snippet-parent');
    const leaf = page.locator('x-snippet-leaf');
    await expect(leaf.getByTestId('capture')).toHaveText('Owner:1');
    await parent.evaluate(async element => { element.selected = null; await element.updateComplete; });
    await expect(leaf.getByTestId('rendered')).toHaveText('');
    await parent.evaluate(async element => { element.selected = undefined; await element.updateComplete; });
    await expect(leaf.getByTestId('default-row')).toHaveText('Receiver:1');
    await parent.getByTestId('replace').click();
    await expect(leaf.getByTestId('alternative')).toHaveText('Owner:alternative:1');
    await page.locator('x-snippet-wrapper').evaluate(element => { window.__snippetWrapper = element; });
    await leaf.evaluate(element => {
      window.__snippetLeaf = element;
      window.__snippetRenders = 0;
      const original = element.render;
      element.render = function() { window.__snippetRenders++; return original.call(this); };
    });
    await parent.evaluate(async element => { element.visible = false; await element.updateComplete; });
    await expect(leaf).toHaveCount(0);
    const before = await page.evaluate(() => window.__snippetRenders);
    await parent.evaluate(async element => { element.prefix = 'Reconnected'; await element.updateComplete; });
    await page.evaluate(() => window.__snippetLeaf.updateComplete);
    expect(await page.evaluate(() => window.__snippetRenders)).toBe(before);
    await parent.getByTestId('mount').evaluate(element => element.append(window.__snippetWrapper));
    await expect(leaf.getByTestId('alternative')).toHaveText('Reconnected:alternative:1');
    await expect(parent.getByTestId('empty-card').getByTestId('fallback')).toBeVisible();
  });

  test(`repeated snippet instances stay independent with ${mode} roots`, async ({ page }) => {
    await page.goto(url);
    const parent = page.locator('x-snippet-parent');
    const repeated = parent.getByTestId('twice');
    await expect(repeated.getByTestId('capture')).toHaveText(['Owner:2', 'Owner:3']);
    const inputs = repeated.getByTestId('row-input');
    await inputs.nth(0).fill('First');
    await inputs.nth(1).fill('Second');
    await parent.evaluate(async element => { element.prefix = 'Next'; await element.updateComplete; });
    await expect(repeated.getByTestId('capture')).toHaveText(['Next:2', 'Next:3']);
    await expect(inputs.nth(0)).toHaveValue('First');
    await expect(inputs.nth(1)).toHaveValue('Second');
    await expect(parent.getByTestId('html-parameter')).toHaveText(['Value', 'Local']);
    await expect(parent.getByTestId('tree-label')).toHaveText(['Outer', 'Inner']);
  });
}

test('HMR refreshes a snippet retained in state without reloading the document', async ({ page }) => {
  const filename = fileURLToPath(new URL('../src/x-snippets/x-snippet-hmr.mate', import.meta.url));
  const source = await readFile(filename, 'utf8');
  await page.goto('/snippet-hmr-preview.html');
  await expect(page.getByTestId('hmr-value')).toHaveText('Original:Owner:1');
  await page.evaluate(() => { window.__snippetDocument = document; });
  try {
    await writeFile(filename, source.replace('Original:', 'Edited:'), 'utf8');
    await expect(page.getByTestId('hmr-value')).toHaveText('Edited:Owner:1', { timeout: 8000 });
    expect(await page.evaluate(() => document === window.__snippetDocument)).toBe(true);
  } finally {
    await writeFile(filename, source, 'utf8');
  }
});
