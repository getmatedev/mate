import { test, expect } from '@playwright/test';
import { Matec } from '@getmate/mate';

test('browser checks match native-backed Node reports and recover without executing source', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const runtime = await Matec();
  const sources = [
    "const untouched = (() => { window.__checkExecuted = true; throw new Error('must not execute') })()\n<p />",
    'let { value } = props()\n<button data-label="👋" onclick={value++}>Bad</button>',
    '<!-- mate:shadow=unknown -->\n<p />',
    '{#snippet broken()}',
    "const emoji = '👋'\n<p>\0</p>",
    '',
  ];
  await page.goto('/check-runtime.html');
  await page.waitForFunction(() => Boolean(window.checkCompiler));
  const results = await page.evaluate(async (sources) => {
    const compiler = await window.checkCompiler;
    const reports = sources.map(source => compiler.check(source, 'src/café.mate'));
    return {
      reports,
      recovered: compiler.check('<p />'),
      compiled: compiler.compile('<p />', 'after-check').includes('after-check'),
      analysis: compiler.analyze('{#snippet broken()}').diagnostics.length,
      manifest: compiler.manifest('<p />', 'after-check').schemaVersion,
      executed: window.__checkExecuted === true,
    };
  }, sources);
  expect(results.reports).toEqual(sources.map(source => runtime.check(source, 'src/café.mate')));
  expect(results.recovered).toEqual(runtime.check('<p />'));
  expect(results.compiled).toBe(true);
  expect(results.analysis).toBeGreaterThan(0);
  expect(results.manifest).toBe(1);
  expect(results.executed).toBe(false);
  expect(errors).toEqual([]);
});
