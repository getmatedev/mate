import { test, expect } from '@playwright/test';
import { Matec } from '@getmate/mate';

test('browser repair decisions match Node without executing source and recover on the same runtimes', async ({ page }) => {
  const runtime = await Matec();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const sources = [
    "import Card from './not-read.mate'\nconst never = (() => { window.__repairExecuted = true; throw new Error('must not execute') })()\n<Card />",
    'let { value } = props()\r\n<button data-label="👋" onclick={value++}>{value}</button>',
    '{#snippet row(value)}<p>{value}</p>{/snippet}<main>{@render row()}</main>',
    '<!-- mate:shadow=invalid -->\n<p />', '{#snippet broken()}', '<p>\0</p>', '', '<p />',
  ];
  await page.goto('/repair-runtime.html');
  await page.waitForFunction(() => Boolean(window.repairCompilers));
  const results = await page.evaluate(async sources => {
    const runtimes = await window.repairCompilers;
    return { reports: runtimes.map(compiler => sources.map(source => compiler.repairPlan(source, 'src/café.mate'))),
      recovered: runtimes.map(compiler => compiler.repairPlan('<p />').status), executed: window.__repairExecuted === true };
  }, sources);
  for (const reports of results.reports) expect(reports).toEqual(sources.map(source => runtime.repairPlan(source, 'src/café.mate')));
  expect(results.recovered).toEqual(['notNeeded', 'notNeeded']);
  expect(results.executed).toBe(false);
  expect(errors).toEqual([]);
});
