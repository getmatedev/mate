import { test, expect } from '@playwright/test';
import { Matec } from '@getmate/mate';

test('browser graph snapshots match Node/WASM, remain read-only and recover after invalid source', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const runtime = await Matec();
  const sources = [
    "import Card from './not-read.mate'\nconst untouched = (() => { window.__graphExecuted = true; throw new Error('must not execute') })()\nlet { имя = '👋', children } = props()\n{#snippet row(value)}<p>{value} {имя}</p>{/snippet}\n<Card>{@render row(имя)}{@render children?.()}</Card>",
    'let { value } = props()\r\n<button onclick={value++}>Bad</button>',
    '{#snippet broken()}', '<p>\0</p>', '', '<p />',
  ];
  await page.goto('/graph-runtime.html');
  await page.waitForFunction(() => Boolean(window.graphCompilers));
  const results = await page.evaluate(async sources => {
    const runtimes = await window.graphCompilers;
    return {
      reports: runtimes.map(compiler => sources.map(source => compiler.graph(source, 'src/café.mate'))),
      recovered: runtimes.map(compiler => compiler.graph('let count = 0\n<p>{count}</p>')),
      executed: window.__graphExecuted === true,
    };
  }, sources);
  for (const reports of results.reports) expect(reports).toEqual(sources.map(source => runtime.graph(source, 'src/café.mate')));
  for (const report of results.recovered) expect(report).toEqual(runtime.graph('let count = 0\n<p>{count}</p>'));
  expect(results.executed).toBe(false);
  expect(errors).toEqual([]);
});
