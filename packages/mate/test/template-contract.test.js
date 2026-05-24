import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

async function readJson(url) {
  return JSON.parse(await readFile(url, 'utf8'));
}

test('default create template stays aligned with published package versions', async () => {
  const template = await readJson(new URL('../templates/default/package.json', import.meta.url));
  const matePackage = await readJson(new URL('../package.json', import.meta.url));
  const vitePluginPackage = await readJson(new URL('../../vite-mate-plugin/package.json', import.meta.url));

  assert.equal(template.scripts.dev, 'mate dev');
  assert.equal(template.scripts.build, 'mate build');
  assert.equal(template.scripts.preview, 'mate preview');
  assert.equal(template.scripts.mate, 'mate');
  assert.equal(template.engines.bun, '>=1.3.13');
  assert.equal(template.version, '0.0.1');
  assert.equal(template.devDependencies['@getmate/mate'], `^${matePackage.version}`);
  assert.equal(template.devDependencies['@getmate/vite-plugin'], `^${vitePluginPackage.version}`);
  assert.equal(template.dependencies.lit, '^3.3.1');
});
