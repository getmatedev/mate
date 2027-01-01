'use strict';

const { readFileSync, writeFileSync, mkdirSync, copyFileSync } = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const compiler = path.resolve(root, '../compiler');
const source = path.join(compiler, 'dist/artifacts/wasm');
const output = path.join(root, 'runtime');
const metadata = JSON.parse(readFileSync(path.join(compiler, 'package.json'), 'utf8'));
const original = readFileSync(path.join(source, 'index.js'), 'utf8');
const packageImport = "import packageJson from '../../../package.json' with { type: 'json' };";
if (!original.includes(packageImport) || !original.includes('_analyze_component') || !original.includes('_check_component')) {
  throw new Error('Build the compiler with source analysis and checking before building the VSCode runtime.');
}
mkdirSync(output, { recursive: true });
// Inline version metadata so the extension does not require JSON import attributes.
writeFileSync(path.join(output, 'index.js'), original.replace(packageImport, `const packageJson = ${JSON.stringify({ version: metadata.version })};`));
writeFileSync(path.join(output, 'package.json'), JSON.stringify({ type: 'module', private: true }));
for (const name of ['matec-runtime.js', 'matec.wasm']) copyFileSync(path.join(source, name), path.join(output, name));
copyFileSync(path.resolve(root, '../../LICENSE'), path.join(root, 'LICENSE'));
console.log('VSCode compiler analysis/check runtime prepared');
