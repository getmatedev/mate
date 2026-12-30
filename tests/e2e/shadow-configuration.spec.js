import { test, expect } from '@playwright/test';

for (const [project, url] of [
  ['default', '/shadow-preview.html'],
  ['open', 'http://127.0.0.1:4174/shadow-preview.html'],
]) {
  test(`real Vite ${project} configuration respects component overrides and interactions`, async ({ page }) => {
    await page.goto(url);
    await page.evaluate(async () => {
      await Promise.all(['shadow-inherited', 'shadow-open', 'shadow-none', 'shadow-closed']
        .map(name => customElements.whenDefined(name)));
      await Promise.all([...document.querySelectorAll('#inherited, #open, #none, #closed')]
        .map(element => element.updateComplete));
    });

    expect(await page.locator('#inherited').evaluate(element => element.shadowRoot !== null))
      .toBe(project === 'open');
    expect(await page.locator('#open').evaluate(element => element.shadowRoot?.mode)).toBe('open');
    expect(await page.locator('#none').evaluate(element => element.shadowRoot === null)).toBe(true);
    expect(await page.locator('#closed').evaluate(element => ({
      exposed: element.shadowRoot !== null,
      lightChildren: element.childElementCount,
    }))).toEqual({ exposed: false, lightChildren: 0 });

    for (const [id, label] of [['inherited', 'Inherited'], ['open', 'Open'], ['none', 'Light']]) {
      const host = page.locator(`#${id}`);
      await host.click();
      const text = await host.evaluate(async element => {
        await element.updateComplete;
        return (element.shadowRoot ?? element).textContent;
      });
      expect(text).toContain(`${label}: 1`);
    }

    const updated = await page.locator('#inherited').evaluate(async element => {
      element.label = 'Updated prop';
      await element.updateComplete;
      return (element.shadowRoot ?? element).textContent;
    });
    expect(updated).toContain('Updated prop: 1');

    // Hit-test the closed component and observe only its public callback result.
    await page.locator('#closed').click();
    await expect(page.locator('#closed-result')).toHaveText('1');
  });
}
