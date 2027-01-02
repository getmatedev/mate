import { test, expect } from '@playwright/test';
import { Matec } from '@getmate/mate';

test('bundled guides match Node in both browser packages without documentation requests', async ({ page, context }) => {
  const runtime = await Matec();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/skills-runtime.html');
  await page.waitForFunction(async () => window.skillsCompilers && (await window.skillsCompilers).length === 2);
  await context.setOffline(true);
  const results = await page.evaluate(async () => {
    const compilers = await window.skillsCompilers;
    return compilers.map(compiler => {
      const catalog = compiler.skills();
      let failure;
      try { compiler.skill('language\0graph'); } catch (error) { failure = error.name; }
      return { catalog, failure, guides: catalog.skills.map(skill => compiler.skill(skill.id)), recovered: compiler.check('<p />').ok };
    });
  });
  await context.setOffline(false);
  for (const result of results) {
    expect(result.catalog).toEqual(runtime.skills());
    expect(result.guides).toEqual(runtime.skills().skills.map(skill => runtime.skill(skill.id)));
    expect(result.failure).toBe('RangeError');
    expect(result.recovered).toBe(true);
  }
  expect(errors).toEqual([]);
});
