import { mkdtemp, access, readFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCommand, setupMateProject } from '../bin/commands/create.js';

const matePackage = JSON.parse(
  await readFile(new URL('../package.json', import.meta.url), 'utf8')
);
test('create command scaffolds a runnable vite project', async () => {
  const tmpBase = await mkdtemp(path.join(tmpdir(), 'mate-create-e2e-'));
  const appName = 'sample-mate-app';
  const appDir = path.join(tmpBase, appName);

  const result = createCommand([appName], {
    cwd: tmpBase,
  });

  assert.equal(result.exitCode, 0);
  assert.equal(result.child, null);
  await setupMateProject(appDir, appName);

  await access(path.join(appDir, 'package.json'), constants.R_OK);
  await access(path.join(appDir, 'index.html'), constants.R_OK);
  await access(path.join(appDir, 'mate.config.mjs'), constants.R_OK);
  await access(path.join(appDir, 'src', 'app.mate'), constants.R_OK);
  await access(path.join(appDir, 'src', 'counter.mate'), constants.R_OK);
  await access(path.join(appDir, 'LICENSE'), constants.R_OK);
  await access(path.join(appDir, 'README.md'), constants.R_OK);
  await access(path.join(appDir, 'source.json'), constants.R_OK);
  await access(path.join(appDir, 'public', 'mate-logo.png'), constants.R_OK);

  const entryContent = await readFile(path.join(appDir, 'index.html'), 'utf8');
  assert.match(entryContent, /src="\/src\/app\.mate"/);
  assert.match(await readFile(path.join(appDir, 'LICENSE'), 'utf8'), /MIT License/);

  const mateConfigContent = await readFile(path.join(appDir, 'mate.config.mjs'), 'utf8');
  assert.match(mateConfigContent, /@getmate\/mate\/config/);

  const counterContent = await readFile(path.join(appDir, 'src', 'counter.mate'), 'utf8');
  assert.match(counterContent, /\{count\}/);

  await assert.rejects(access(path.join(appDir, 'src', 'counter.ts'), constants.R_OK));
  await assert.rejects(access(path.join(appDir, 'src', 'assets'), constants.R_OK));
  await assert.rejects(access(path.join(appDir, 'vite.config.ts'), constants.R_OK));

  const packageContent = JSON.parse(await readFile(path.join(appDir, 'package.json'), 'utf8'));
  assert.equal(packageContent.scripts.dev, 'mate dev');
  assert.equal(packageContent.scripts.build, 'mate build');
  assert.equal(packageContent.scripts.preview, 'mate preview');
  assert.equal(packageContent.scripts.mate, 'mate');
  assert.equal(packageContent.engines.bun, '>=1.3.13');
  assert.equal(packageContent.version, '0.0.1');
  assert.equal(packageContent.license, 'MIT');
  assert.equal(packageContent.devDependencies['@getmate/vite-plugin'], undefined);
  assert.equal(packageContent.devDependencies.vite, undefined);
  assert.equal(packageContent.devDependencies['@getmate/mate'], `^${matePackage.version}`);
  assert.equal(packageContent.dependencies.lit, undefined);
});
