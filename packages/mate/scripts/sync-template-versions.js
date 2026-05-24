import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mateDir = path.resolve(__dirname, '..');

const templatePackagePath = path.join(mateDir, 'templates', 'default', 'package.json');
const matePackagePath = path.join(mateDir, 'package.json');
const vitePluginPackagePath = path.resolve(mateDir, '..', 'vite-mate-plugin', 'package.json');

function withCaret(version) {
  return version.startsWith('^') ? version : `^${version}`;
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'));
}

const checkOnly = process.argv.includes('--check');

const [templatePackage, matePackage, vitePluginPackage] = await Promise.all([
  readJson(templatePackagePath),
  readJson(matePackagePath),
  readJson(vitePluginPackagePath),
]);

const expectedMate = withCaret(matePackage.version);
const expectedVitePlugin = withCaret(vitePluginPackage.version);

const currentMate = templatePackage.devDependencies?.['@getmate/mate'];
const currentVitePlugin = templatePackage.devDependencies?.['@getmate/vite-plugin'];

const hasDiff = currentMate !== expectedMate || currentVitePlugin !== expectedVitePlugin;

if (checkOnly) {
  if (hasDiff) {
    console.error('[mate] Template dependency versions are out of sync.');
    console.error(`  Expected @getmate/mate: ${expectedMate}, found: ${currentMate ?? '<missing>'}`);
    console.error(`  Expected @getmate/vite-plugin: ${expectedVitePlugin}, found: ${currentVitePlugin ?? '<missing>'}`);
    process.exit(1);
  }

  console.log('[mate] Template dependency versions are in sync.');
  process.exit(0);
}

templatePackage.devDependencies = templatePackage.devDependencies ?? {};
templatePackage.devDependencies['@getmate/mate'] = expectedMate;
templatePackage.devDependencies['@getmate/vite-plugin'] = expectedVitePlugin;

await writeFile(templatePackagePath, `${JSON.stringify(templatePackage, null, 2)}\n`, 'utf8');
console.log('[mate] Updated template dependency versions.');
