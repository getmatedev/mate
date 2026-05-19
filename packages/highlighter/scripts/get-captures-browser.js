import fs from 'fs/promises';
import path from 'path';
import puppeteer from 'puppeteer';

const OUTPUT = path.resolve('tests/output/browser-captures.json');
const SERVER_URL = 'http://localhost:4173';

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();

  await page.goto(SERVER_URL, { waitUntil: 'networkidle0' });

  const captures = await page.evaluate(() => {
    return window.__CAPTURES__ || [];
  });

  await fs.mkdir(path.dirname(OUTPUT), { recursive: true });
  await fs.writeFile(OUTPUT, JSON.stringify(captures, null, 2), 'utf8');

  console.log(`✅ Saved ${captures.length} captures to ${OUTPUT} \n`);
  await browser.close();
})();
